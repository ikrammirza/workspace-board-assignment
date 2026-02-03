import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";

export default function Members() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      const res = await api.get("/members");
      return res.data;
    },
  });

  const createMemberMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/members", payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["members"] });
      setName("");
      setEmail("");
    },
  });

  const sortedMembers = useMemo(() => {
    const list = membersQuery.data ?? [];
    return [...list].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }, [membersQuery.data]);

  function onSubmit(e) {
    e.preventDefault();
    createMemberMutation.mutate({ name, email });
  }

  return (
    <div className="page">
      <div className="pageHeader">
        <h2>Members</h2>
        <p>Add new members and view the list.</p>
      </div>

      <div className="grid2">
        <section className="card">
          <h3>Add Member</h3>
          <form className="form" onSubmit={onSubmit}>
            <label>
              Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ayesha Khan"
                required
              />
            </label>

            <label>
              Email
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., ayesha@gmail.com"
                type="email"
                required
              />
            </label>

            <button className="btn" disabled={createMemberMutation.isPending}>
              {createMemberMutation.isPending ? "Adding..." : "Add Member"}
            </button>

            {createMemberMutation.isError && (
              <div className="error">
                {createMemberMutation.error?.response?.data?.message ||
                  createMemberMutation.error?.message ||
                  "Error creating member"}
              </div>
            )}
          </form>
        </section>

        <section className="card">
          <h3>Member List</h3>

          {membersQuery.isLoading && <div className="muted">Loading members…</div>}
          {membersQuery.isError && (
            <div className="error">
              {membersQuery.error?.response?.data?.message ||
                membersQuery.error?.message ||
                "Error loading members"}
            </div>
          )}

          {!membersQuery.isLoading && sortedMembers.length === 0 && (
            <div className="muted">No members yet. Add your first member.</div>
          )}

          <div className="list">
            {sortedMembers.map((m) => (
              <div key={m._id} className="listRow">
                <div className="avatar">{(m.name || "?").slice(0, 1).toUpperCase()}</div>
                <div className="listText">
                  <div className="listTitle">{m.name}</div>
                  <div className="listSub">{m.email}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
