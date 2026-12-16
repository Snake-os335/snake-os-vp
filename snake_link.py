"""Snake Link — una serpiente entre dos escritorios.

Hasta el 21 de diciembre de 2026 a las 00:00 (hora de España) las rutas de
juego responden 403. La ventana solo puede explicar cómo funciona.

A partir de esa fecha:
  GET  /api/snake-link/status     dice si ya está abierto y la hora del servidor
  POST /api/snake-link/room       crea un código de 4 letras (hace falta sesión)
  WS   /api/snake-link/ws?code=   une a la sala (máximo 2) y reenvía

El servidor no simula la serpiente: reenvía lo que manda un lado al otro.
"""
from __future__ import annotations

import json
import secrets
import time
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

from fastapi import APIRouter, HTTPException, Request, WebSocket, WebSocketDisconnect

from auth import COOKIE_NAME, user_from_session

try:
    from db import display_name
except Exception:  # pragma: no cover - el nombre es un detalle, no la sala
    def display_name(row: Any) -> str:
        try:
            return str(row["name"] or row["email"] or "Alguien")
        except Exception:
            return "Alguien"


# Lunes 21 de diciembre de 2026, medianoche en España (CET, UTC+1).
UNLOCK = datetime(2026, 12, 21, 0, 0, tzinfo=ZoneInfo("Europe/Madrid"))
OPENS_ISO = "2026-12-21T00:00:00+01:00"

_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
_CODE_LEN = 4
_MAX_MSG = 900_000
_ROOM_TTL = 2 * 60 * 60
_MAX_ROOMS = 200
_LOCKED = "Snake Link se abre el 21 de diciembre de 2026"
# El cliente no puede hacerse pasar por el servidor.
_RESERVED = {"welcome", "peer", "bye", "error"}


class _Member:
    def __init__(self, ws: WebSocket, side: int, name: str, user_id: int) -> None:
        self.ws = ws
        self.side = side
        self.name = name
        self.user_id = user_id


class _Room:
    def __init__(self, code: str) -> None:
        self.code = code
        self.members: list[_Member] = []
        self.touch = time.time()


_rooms: dict[str, _Room] = {}


def _open() -> bool:
    return datetime.now(ZoneInfo("Europe/Madrid")) >= UNLOCK


def _require_open() -> None:
    if not _open():
        raise HTTPException(status_code=403, detail=_LOCKED)


def _require_user(request: Request) -> Any:
    user = user_from_session(request.cookies.get(COOKIE_NAME))
    if not user:
        raise HTTPException(status_code=401, detail="No autenticado")
    return user


def _norm_code(value: str) -> str:
    raw = "".join(ch for ch in str(value or "").upper() if ch in _ALPHABET)
    return raw[:_CODE_LEN]


def _prune() -> None:
    now = time.time()
    dead = [code for code, room in _rooms.items() if now - room.touch > _ROOM_TTL or not room.members and now - room.touch > 600]
    # Una sala recién creada todavía no tiene a nadie: se conserva 10 minutos
    # para que la otra persona llegue a escribir el código. Una sala vacía
    # después de irse todo el mundo se borra en el propio cierre.
    for code in dead:
        room = _rooms.get(code)
        if room and room.members and now - room.touch > _ROOM_TTL:
            _rooms.pop(code, None)
        elif room and not room.members and now - room.touch > 600:
            _rooms.pop(code, None)
    if len(_rooms) > _MAX_ROOMS:
        oldest = sorted(_rooms.values(), key=lambda room: room.touch)
        for room in oldest[: len(_rooms) - _MAX_ROOMS]:
            _rooms.pop(room.code, None)


def _new_code() -> str:
    _prune()
    for _ in range(30):
        code = "".join(secrets.choice(_ALPHABET) for _ in range(_CODE_LEN))
        if code not in _rooms:
            return code
    raise HTTPException(status_code=503, detail="Ahora mismo no se puede crear un enlace")


def _person_name(user: Any) -> str:
    try:
        name = str(display_name(user) or "").strip()
    except Exception:
        name = ""
    return name or "Alguien"


def build_router() -> APIRouter:
    router = APIRouter()

    @router.get("/api/snake-link/status")
    def snake_link_status() -> dict[str, Any]:
        now = datetime.now(ZoneInfo("Europe/Madrid"))
        return {"open": now >= UNLOCK, "opens": OPENS_ISO, "now": now.isoformat()}

    @router.post("/api/snake-link/room")
    def snake_link_room(request: Request) -> dict[str, str]:
        _require_open()
        _require_user(request)
        code = _new_code()
        _rooms[code] = _Room(code)
        return {"code": code}

    @router.websocket("/api/snake-link/ws")
    async def snake_link_ws(websocket: WebSocket, code: str = "") -> None:
        # Reservar el sitio antes del primer await: así dos conexiones a la vez
        # no se quedan las dos con el lado 0.
        norm = _norm_code(code)
        user = user_from_session(websocket.cookies.get(COOKIE_NAME))
        err = ""
        member: _Member | None = None
        room: _Room | None = None
        if not _open():
            err = _LOCKED
        elif not user:
            err = "No autenticado"
        elif len(norm) != _CODE_LEN:
            err = "Ese código no existe"
        else:
            _prune()
            room = _rooms.get(norm)
            if room is None:
                err = "Ese código no existe"
            elif len(room.members) >= 2:
                err = "Ese enlace ya tiene dos personas"
            else:
                side = 0 if all(item.side != 0 for item in room.members) else 1
                member = _Member(websocket, side, _person_name(user), int(user["id"]))
                room.members.append(member)
                room.touch = time.time()

        await websocket.accept()
        if err or member is None or room is None:
            if member is not None and room is not None and member in room.members:
                room.members.remove(member)
            try:
                await websocket.send_json({"t": "error", "error": err or "No se ha podido entrar"})
            except Exception:
                pass
            try:
                await websocket.close()
            except Exception:
                pass
            return

        try:
            await websocket.send_json({"t": "welcome", "side": member.side, "code": room.code, "name": member.name})
            others = [item for item in room.members if item is not member]
            for other in others:
                try:
                    await other.ws.send_json({"t": "peer", "side": member.side, "name": member.name})
                except Exception:
                    pass
                try:
                    await websocket.send_json({"t": "peer", "side": other.side, "name": other.name})
                except Exception:
                    pass
            while True:
                raw = await websocket.receive_text()
                room.touch = time.time()
                if len(raw) > _MAX_MSG:
                    await websocket.send_json({"t": "error", "error": "Eso es demasiado grande (máximo 500 KB)"})
                    continue
                try:
                    msg = json.loads(raw)
                except Exception:
                    continue
                if not isinstance(msg, dict):
                    continue
                kind = msg.get("t")
                if not isinstance(kind, str) or kind in _RESERVED or len(kind) > 20:
                    continue
                for other in list(room.members):
                    if other is member:
                        continue
                    try:
                        await other.ws.send_text(raw)
                    except Exception:
                        pass
        except WebSocketDisconnect:
            pass
        except Exception:
            pass
        finally:
            if member in room.members:
                room.members.remove(member)
            for other in list(room.members):
                try:
                    await other.ws.send_json({"t": "bye", "side": member.side})
                except Exception:
                    pass
            if not room.members:
                _rooms.pop(room.code, None)

    return router
