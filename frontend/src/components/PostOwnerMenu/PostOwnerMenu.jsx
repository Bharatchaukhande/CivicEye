import { useState } from "react";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api, { getErrorMessage } from "../../api/axios";

export default function PostOwnerMenu({ post, onEdited, onDeleted }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!user || String(user.userId) !== String(post.authorId) || !["CITIZEN", "REPRESENTATIVE"].includes(user.role)) return null;
  if (post.postType === "COMPLAINT" && post.complaintStatus !== "REPORTED") return null;
  async function save(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { const res = await api.patch(`/posts/${post.postId}`, { title: title.trim(), description: description.trim() }); setEditing(false); onEdited(res.data); }
    catch (err) { setError(getErrorMessage(err, "Unable to edit post.")); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm("Delete this post? It will no longer appear publicly.")) return;
    setBusy(true); setError("");
    try { await api.delete(`/posts/${post.postId}`); onDeleted(); }
    catch (err) { setError(getErrorMessage(err, "Unable to delete post.")); }
    finally { setBusy(false); }
  }
  return <div className="relative my-2" onClick={e => e.stopPropagation()}>
    <button type="button" aria-label="Post options" aria-expanded={open} disabled={busy} onClick={() => setOpen(!open)} className="rounded-full p-2 hover:bg-input"><Ellipsis size={22}/></button>
    {open && <div className="absolute right-0 z-20 min-w-36 rounded-xl border border-border bg-panel p-2 shadow-lg">
      <button type="button" disabled={busy} onClick={() => {setTitle(post.title); setDescription(post.description); setEditing(true); setOpen(false); setError("");}} className="flex w-full items-center gap-2 rounded-lg p-2 hover:bg-input"><Pencil size={16}/> Edit</button>
      <button type="button" disabled={busy} onClick={remove} className="flex w-full items-center gap-2 rounded-lg p-2 text-red-500 hover:bg-input"><Trash2 size={16}/> Delete</button>
    </div>}
    {editing && <form onSubmit={save} className="space-y-2 rounded-xl border border-border bg-panel p-3">
      <label className="block text-sm">Title<input required maxLength={250} value={title} onChange={e=>setTitle(e.target.value)} className="block w-full rounded-lg border border-border bg-input p-2"/></label>
      <label className="block text-sm">Description<textarea required maxLength={10000} rows={5} value={description} onChange={e=>setDescription(e.target.value)} className="block w-full rounded-lg border border-border bg-input p-2"/></label>
      <button disabled={busy || !title.trim() || !description.trim()} className="rounded-full bg-accent px-4 py-2 text-white disabled:opacity-50">Save changes</button>
      <button type="button" disabled={busy} onClick={()=>setEditing(false)} className="px-4 py-2">Cancel</button>
    </form>}
    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
  </div>;
}
