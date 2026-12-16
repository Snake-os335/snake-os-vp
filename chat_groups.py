"""Grupos de Doganiero Chat, al estilo de WhatsApp.

Un grupo tiene nombre, un admin (quien lo crea) y miembros elegidos entre las
cuentas que esa persona ya ha añadido. Los mensajes son de todos: texto, foto,
vídeo, audio y notas de voz. Quien entra solo ve lo que se escribió desde que
entró. El admin puede añadir y quitar; cualquiera puede salir.
"""
from __future__ import annotations

import time
from typing import Any

import added_accounts
import db

MAX_MEMBERS = 50


def init(conn=None) -> None:
    sql = """
        CREATE TABLE IF NOT EXISTS chat_groups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            created_by INTEGER NOT NULL,
            created_at REAL NOT NULL
        );
        CREATE TABLE IF NOT EXISTS chat_group_members (
            group_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            role TEXT NOT NULL DEFAULT 'member',
            joined_at REAL NOT NULL,
            last_read_id INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (group_id, user_id)
        );
        CREATE TABLE IF NOT EXISTS chat_group_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            group_id INTEGER NOT NULL,
            from_user_id INTEGER NOT NULL,
            text TEXT NOT NULL,
            image TEXT,
            created_at REAL NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_cg_msg_group
            ON chat_group_messages(group_id, id);
        CREATE TABLE IF NOT EXISTS chat_group_files (
            message_id INTEGER PRIMARY KEY,
            file_id TEXT NOT NULL,
            name TEXT NOT NULL,
            mime TEXT NOT NULL,
            size INTEGER NOT NULL
        );
    """
    if conn is not None:
        conn.executescript(sql)
        return
    with db.get_conn() as c:
        c.executescript(sql)


def _clean_name(name: str) -> str:
    name = " ".join(str(name or "").split())
    if not name or len(name) > 80:
        raise ValueError("name")
    return name


def _kids(user_id: int):
    import osx_extras
    return osx_extras.kids_policy(int(user_id))


def _guard_kids(user_id: int) -> Any:
    policy = _kids(user_id)
    if policy is not None and policy.get("chat") == "off":
        raise PermissionError("kids-off")
    return policy


def _brief(row) -> dict[str, Any]:
    uid = int(row["id"] if "id" in row.keys() else row["user_id"])
    return {
        "id": uid,
        "email": row["email"],
        "name": db.display_name(row),
        "avatar": row["avatar"],
        "pro": db.pro_flag(uid),
    }


def _member_row(row) -> dict[str, Any]:
    brief = _brief(row)
    brief["role"] = row["role"]
    brief["joinedAt"] = float(row["joined_at"])
    return brief


def is_member(group_id: int, user_id: int) -> bool:
    with db.get_conn() as conn:
        init(conn)
        row = conn.execute(
            "SELECT 1 FROM chat_group_members WHERE group_id = ? AND user_id = ?",
            (int(group_id), int(user_id)),
        ).fetchone()
    return row is not None


def _role(conn, group_id: int, user_id: int) -> str | None:
    row = conn.execute(
        "SELECT role, joined_at FROM chat_group_members WHERE group_id = ? AND user_id = ?",
        (int(group_id), int(user_id)),
    ).fetchone()
    return str(row["role"]) if row else None


def _load_group(conn, group_id: int, user_id: int) -> dict[str, Any] | None:
    grow = conn.execute("SELECT * FROM chat_groups WHERE id = ?", (int(group_id),)).fetchone()
    if not grow:
        return None
    role = _role(conn, group_id, user_id)
    if not role:
        return None
    members = [
        _member_row(r)
        for r in conn.execute(
            """
            SELECT u.id, u.email, u.name, u.avatar, m.role, m.joined_at
            FROM chat_group_members m
            JOIN users u ON u.id = m.user_id
            WHERE m.group_id = ?
            ORDER BY CASE m.role WHEN 'admin' THEN 0 ELSE 1 END, m.joined_at, u.id
            """,
            (int(group_id),),
        ).fetchall()
    ]
    return {
        "id": int(grow["id"]),
        "name": grow["name"],
        "createdBy": int(grow["created_by"]),
        "createdAt": float(grow["created_at"]),
        "role": role,
        "members": members,
        "memberCount": len(members),
        "email": f"group:{int(grow['id'])}",
        "avatar": "👥",
        "group": True,
    }


def _msg(conn, row) -> dict[str, Any]:
    sender = conn.execute(
        "SELECT id, email, name, avatar FROM users WHERE id = ?",
        (int(row["from_user_id"]),),
    ).fetchone()
    image = row["image"] if "image" in row.keys() else None
    return {
        "id": int(row["id"]),
        "groupId": int(row["group_id"]),
        "fromUserId": int(row["from_user_id"]),
        "toUserId": None,
        "text": row["text"],
        "image": str(image) if image else None,
        "ts": float(row["created_at"]),
        "readAt": None,
        "from": _brief(sender) if sender else {"id": int(row["from_user_id"]), "email": "", "name": "Usuario", "avatar": "🐶"},
        "to": None,
    }


def _member_ids(conn, group_id: int) -> list[int]:
    return [int(r["user_id"]) for r in conn.execute(
        "SELECT user_id FROM chat_group_members WHERE group_id = ?",
        (int(group_id),),
    ).fetchall()]


def _insert_message(conn, group_id: int, user_id: int, text: str, image: str | None, created_at: float) -> dict[str, Any]:
    text = (text or "").strip()
    if image and not text:
        text = "📷 Foto"
    if not text:
        raise ValueError("empty")
    if len(text) > 2000:
        text = text[:2000]
    recent = conn.execute(
        """
        SELECT * FROM chat_group_messages
        WHERE group_id = ? AND from_user_id = ? AND text = ?
          AND IFNULL(image, '') = ? AND created_at >= ?
        ORDER BY id DESC LIMIT 1
        """,
        (int(group_id), int(user_id), text, image or "", float(created_at) - 2.0),
    ).fetchone()
    if recent:
        msg = _msg(conn, recent)
        msg["_deduped"] = True
        return msg
    cur = conn.execute(
        """
        INSERT INTO chat_group_messages (group_id, from_user_id, text, image, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (int(group_id), int(user_id), text, image, float(created_at)),
    )
    row = conn.execute("SELECT * FROM chat_group_messages WHERE id = ?", (int(cur.lastrowid),)).fetchone()
    conn.execute(
        "UPDATE chat_group_members SET last_read_id = ? WHERE group_id = ? AND user_id = ?",
        (int(cur.lastrowid), int(group_id), int(user_id)),
    )
    return _msg(conn, row)


def resolve_contacts(actor_id: int, emails: list[str]) -> list[int]:
    """Ids de cuentas que el actor ya añadió. Falla si Kids no deja el chat."""
    policy = _guard_kids(actor_id)
    found: list[int] = []
    seen: set[int] = set()
    for raw in emails or []:
        email = str(raw or "").strip().lower()
        if not email:
            continue
        if policy is not None and email not in (policy.get("contacts") or []):
            raise PermissionError("kids")
        user = db.get_user_by_email(email)
        if not user:
            continue
        uid = int(user["id"])
        if uid == int(actor_id) or uid in seen:
            continue
        if not added_accounts.has(int(actor_id), uid):
            raise ValueError("notcontact")
        seen.add(uid)
        found.append(uid)
    return found


def create_group(owner_id: int, name: str, member_ids: list[int]) -> dict[str, Any]:
    owner_id = int(owner_id)
    _guard_kids(owner_id)
    name = _clean_name(name)
    ids = []
    for mid in member_ids or []:
        mid = int(mid)
        if mid == owner_id or mid in ids:
            continue
        if not added_accounts.has(owner_id, mid):
            raise ValueError("notcontact")
        ids.append(mid)
    if not ids:
        raise ValueError("members")
    if 1 + len(ids) > MAX_MEMBERS:
        raise ValueError("full")
    now = time.time()
    with db.get_conn() as conn:
        init(conn)
        cur = conn.execute(
            "INSERT INTO chat_groups (name, created_by, created_at) VALUES (?, ?, ?)",
            (name, owner_id, now),
        )
        gid = int(cur.lastrowid)
        conn.execute(
            "INSERT INTO chat_group_members (group_id, user_id, role, joined_at, last_read_id) VALUES (?, ?, 'admin', ?, 0)",
            (gid, owner_id, now),
        )
        for mid in ids:
            conn.execute(
                "INSERT INTO chat_group_members (group_id, user_id, role, joined_at, last_read_id) VALUES (?, ?, 'member', ?, 0)",
                (gid, mid, now),
            )
        owner = conn.execute("SELECT id, email, name, avatar FROM users WHERE id = ?", (owner_id,)).fetchone()
        who = db.display_name(owner) if owner else "Alguien"
        msg = _insert_message(conn, gid, owner_id, f"👥 {who} creó el grupo «{name}»", None, now + 0.001)
        group = _load_group(conn, gid, owner_id)
        recipients = _member_ids(conn, gid)
    return {"group": group, "message": msg, "recipients": recipients}


def get_group(group_id: int, user_id: int) -> dict[str, Any] | None:
    with db.get_conn() as conn:
        init(conn)
        return _load_group(conn, int(group_id), int(user_id))


def rename_group(group_id: int, user_id: int, name: str) -> dict[str, Any]:
    user_id = int(user_id)
    _guard_kids(user_id)
    name = _clean_name(name)
    now = time.time()
    with db.get_conn() as conn:
        init(conn)
        if _role(conn, group_id, user_id) != "admin":
            raise PermissionError("admin")
        conn.execute("UPDATE chat_groups SET name = ? WHERE id = ?", (name, int(group_id)))
        user = conn.execute("SELECT id, email, name, avatar FROM users WHERE id = ?", (user_id,)).fetchone()
        who = db.display_name(user) if user else "Alguien"
        msg = _insert_message(conn, group_id, user_id, f"👥 {who} cambió el nombre del grupo a «{name}»", None, now)
        group = _load_group(conn, group_id, user_id)
        recipients = _member_ids(conn, group_id)
    return {"group": group, "message": msg, "recipients": recipients}


def add_members(group_id: int, actor_id: int, member_ids: list[int]) -> dict[str, Any]:
    actor_id = int(actor_id)
    _guard_kids(actor_id)
    now = time.time()
    with db.get_conn() as conn:
        init(conn)
        if _role(conn, group_id, actor_id) != "admin":
            raise PermissionError("admin")
        already = set(_member_ids(conn, group_id))
        if len(already) >= MAX_MEMBERS:
            raise ValueError("full")
        added = []
        for mid in member_ids or []:
            mid = int(mid)
            if mid in already or mid == actor_id:
                continue
            if not added_accounts.has(actor_id, mid):
                raise ValueError("notcontact")
            if len(already) + 1 > MAX_MEMBERS:
                raise ValueError("full")
            conn.execute(
                "INSERT INTO chat_group_members (group_id, user_id, role, joined_at, last_read_id) VALUES (?, ?, 'member', ?, 0)",
                (int(group_id), mid, now),
            )
            already.add(mid)
            added.append(mid)
        if not added:
            raise ValueError("members")
        actor = conn.execute("SELECT id, email, name, avatar FROM users WHERE id = ?", (actor_id,)).fetchone()
        names = []
        for mid in added:
            u = conn.execute("SELECT id, email, name, avatar FROM users WHERE id = ?", (mid,)).fetchone()
            names.append(db.display_name(u) if u else "alguien")
        who = db.display_name(actor) if actor else "Alguien"
        joined = ", ".join(names)
        msg = _insert_message(conn, group_id, actor_id, f"👥 {who} añadió a {joined}", None, now)
        group = _load_group(conn, group_id, actor_id)
        recipients = _member_ids(conn, group_id)
    return {"group": group, "message": msg, "recipients": recipients}


def remove_member(group_id: int, actor_id: int, member_id: int) -> dict[str, Any]:
    """Quitar a otra persona (solo admin) o salir (member_id == actor)."""
    actor_id = int(actor_id)
    member_id = int(member_id)
    group_id = int(group_id)
    _guard_kids(actor_id)
    now = time.time()
    with db.get_conn() as conn:
        init(conn)
        role = _role(conn, group_id, actor_id)
        if not role:
            raise LookupError("group")
        target_role = _role(conn, group_id, member_id)
        if not target_role:
            raise LookupError("member")
        leaving = member_id == actor_id
        if not leaving and role != "admin":
            raise PermissionError("admin")
        actor = conn.execute("SELECT id, email, name, avatar FROM users WHERE id = ?", (actor_id,)).fetchone()
        target = conn.execute("SELECT id, email, name, avatar FROM users WHERE id = ?", (member_id,)).fetchone()
        who = db.display_name(actor) if actor else "Alguien"
        them = db.display_name(target) if target else "Alguien"
        text = f"👥 {who} salió del grupo" if leaving else f"👥 {who} quitó a {them}"
        # El aviso se escribe antes de borrar, para que también le llegue a quien sale.
        msg = _insert_message(conn, group_id, actor_id, text, None, now)
        recipients = _member_ids(conn, group_id)
        conn.execute(
            "DELETE FROM chat_group_members WHERE group_id = ? AND user_id = ?",
            (group_id, member_id),
        )
        left = _member_ids(conn, group_id)
        gone = False
        if not left:
            _delete_group(conn, group_id)
            gone = True
            group = None
        else:
            admins = conn.execute(
                "SELECT user_id FROM chat_group_members WHERE group_id = ? AND role = 'admin'",
                (group_id,),
            ).fetchone()
            if not admins:
                nxt = conn.execute(
                    "SELECT user_id FROM chat_group_members WHERE group_id = ? ORDER BY joined_at, user_id LIMIT 1",
                    (group_id,),
                ).fetchone()
                if nxt:
                    conn.execute(
                        "UPDATE chat_group_members SET role = 'admin' WHERE group_id = ? AND user_id = ?",
                        (group_id, int(nxt["user_id"])),
                    )
            group = _load_group(conn, group_id, actor_id) if actor_id in left else None
    return {
        "group": group,
        "message": msg,
        "recipients": recipients,
        "kicked": None if leaving else member_id,
        "left": leaving,
        "gone": gone,
    }


def _delete_group(conn, group_id: int) -> None:
    import chat_media
    rows = conn.execute(
        """
        SELECT f.file_id FROM chat_group_files f
        JOIN chat_group_messages m ON m.id = f.message_id
        WHERE m.group_id = ?
        """,
        (int(group_id),),
    ).fetchall()
    for r in rows:
        try:
            (chat_media.VIDEO_DIR / f"{r['file_id']}.bin").unlink(missing_ok=True)
        except OSError:
            pass
    conn.execute(
        "DELETE FROM chat_group_files WHERE message_id IN (SELECT id FROM chat_group_messages WHERE group_id = ?)",
        (int(group_id),),
    )
    conn.execute("DELETE FROM chat_group_messages WHERE group_id = ?", (int(group_id),))
    conn.execute("DELETE FROM chat_group_members WHERE group_id = ?", (int(group_id),))
    conn.execute("DELETE FROM chat_groups WHERE id = ?", (int(group_id),))


def post_message(group_id: int, user_id: int, text: str, image: str | None = None) -> dict[str, Any]:
    user_id = int(user_id)
    _guard_kids(user_id)
    now = time.time()
    with db.get_conn() as conn:
        init(conn)
        if not _role(conn, group_id, user_id):
            raise LookupError("group")
        msg = _insert_message(conn, int(group_id), user_id, text, image, now)
        recipients = _member_ids(conn, group_id)
        grow = conn.execute("SELECT name FROM chat_groups WHERE id = ?", (int(group_id),)).fetchone()
    return {
        "message": msg,
        "recipients": recipients,
        "groupName": grow["name"] if grow else "Grupo",
        "deduped": bool(msg.pop("_deduped", False)),
    }


def list_messages(group_id: int, user_id: int, limit: int = 120) -> list[dict[str, Any]]:
    limit = max(1, min(300, int(limit)))
    with db.get_conn() as conn:
        init(conn)
        mem = conn.execute(
            "SELECT joined_at FROM chat_group_members WHERE group_id = ? AND user_id = ?",
            (int(group_id), int(user_id)),
        ).fetchone()
        if not mem:
            raise LookupError("group")
        rows = conn.execute(
            """
            SELECT * FROM chat_group_messages
            WHERE group_id = ? AND created_at >= ?
            ORDER BY id DESC LIMIT ?
            """,
            (int(group_id), float(mem["joined_at"]) - 0.001, limit),
        ).fetchall()
        out = [_msg(conn, r) for r in rows]
        if rows:
            conn.execute(
                "UPDATE chat_group_members SET last_read_id = ? WHERE group_id = ? AND user_id = ?",
                (int(rows[0]["id"]), int(group_id), int(user_id)),
            )
    out.reverse()
    decorate(out)
    return out


def link_file(message_id: int, info: dict[str, Any]) -> None:
    with db.get_conn() as conn:
        init(conn)
        conn.execute(
            """
            INSERT OR REPLACE INTO chat_group_files (message_id, file_id, name, mime, size)
            VALUES (?, ?, ?, ?, ?)
            """,
            (int(message_id), str(info["fileId"]), str(info.get("name") or "archivo")[:160], str(info.get("mime") or "application/octet-stream"), int(info.get("size") or 0)),
        )


def decorate(messages: list[dict[str, Any]]) -> None:
    if not messages:
        return
    ids = [int(m["id"]) for m in messages if m.get("id")]
    if not ids:
        return
    q = ",".join("?" * len(ids))
    with db.get_conn() as conn:
        init(conn)
        rows = conn.execute(f"SELECT * FROM chat_group_files WHERE message_id IN ({q})", ids).fetchall()
    by = {int(r["message_id"]): r for r in rows}
    for m in messages:
        r = by.get(int(m["id"]))
        if not r:
            continue
        mime = str(r["mime"] or "")
        entry = {
            "url": f"/api/chat/groups/file/{int(m['id'])}",
            "name": r["name"],
            "mime": mime,
            "size": int(r["size"]),
        }
        if mime.startswith("audio/"):
            entry["voice"] = str(r["name"] or "").lower().startswith("voice-")
            m["audio"] = entry
        else:
            m["video"] = entry


def file_for(message_id: int, user_id: int) -> dict[str, Any] | None:
    import chat_media
    with db.get_conn() as conn:
        init(conn)
        row = conn.execute(
            """
            SELECT f.file_id, f.name, f.mime, m.group_id, m.created_at, mem.joined_at
            FROM chat_group_files f
            JOIN chat_group_messages m ON m.id = f.message_id
            JOIN chat_group_members mem ON mem.group_id = m.group_id AND mem.user_id = ?
            WHERE f.message_id = ? AND m.created_at >= mem.joined_at - 0.001
            """,
            (int(user_id), int(message_id)),
        ).fetchone()
    if not row:
        return None
    path = chat_media.VIDEO_DIR / f"{row['file_id']}.bin"
    if not path.is_file():
        return None
    return {"path": path, "mime": row["mime"], "name": row["name"]}


def threads_for(user_id: int) -> list[dict[str, Any]]:
    uid = int(user_id)
    with db.get_conn() as conn:
        init(conn)
        groups = conn.execute(
            """
            SELECT g.id, g.name, m.role,
                   (SELECT COUNT(*) FROM chat_group_members WHERE group_id = g.id) AS members
            FROM chat_groups g
            JOIN chat_group_members m ON m.group_id = g.id AND m.user_id = ?
            ORDER BY g.id DESC
            """,
            (uid,),
        ).fetchall()
        out = []
        for g in groups:
            gid = int(g["id"])
            mem = conn.execute(
                "SELECT joined_at, last_read_id FROM chat_group_members WHERE group_id = ? AND user_id = ?",
                (gid, uid),
            ).fetchone()
            last = conn.execute(
                """
                SELECT * FROM chat_group_messages
                WHERE group_id = ? AND created_at >= ?
                ORDER BY id DESC LIMIT 1
                """,
                (gid, float(mem["joined_at"]) - 0.001),
            ).fetchone()
            unread = conn.execute(
                """
                SELECT COUNT(*) AS c FROM chat_group_messages
                WHERE group_id = ? AND id > ? AND from_user_id != ? AND created_at >= ?
                """,
                (gid, int(mem["last_read_id"] or 0), uid, float(mem["joined_at"]) - 0.001),
            ).fetchone()
            last_msg = _msg(conn, last) if last else None
            if last_msg:
                last_msg["image"] = None
            out.append({
                "peer": {
                    "id": gid,
                    "email": f"group:{gid}",
                    "name": g["name"],
                    "avatar": "👥",
                    "group": True,
                    "role": g["role"],
                    "memberCount": int(g["members"] or 0),
                },
                "lastMessage": last_msg,
                "unread": int(unread["c"] if unread else 0),
                "group": True,
            })
    return out
