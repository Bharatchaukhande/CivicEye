import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar/Navbar";
import Sidebar from "../components/Sidebar/Sidebar";
import ComplaintCard from "../components/ComplaintCard/ComplaintCard";
import LocationFilter from "../components/LocationFilter/LocationFilter";
import RightSidebar from "../components/RightSidebar/RightSidebar";

import api from "../api/axios";

export default function Feed() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [areaId, setAreaId] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchPosts() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/posts", {
          params: areaId ? { areaId } : {},
        });

        if (!ignore) {
          setPosts(response.data);
        }
      } catch {
        if (!ignore) {
          setError(
            "Unable to load posts. Make sure the backend is running on port 8080."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchPosts();

    return () => {
      ignore = true;
    };
  }, [areaId, refreshKey]);

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return posts.filter((post) => {
      let matchesFilter = true;

      if (activeFilter === "COMPLAINT") {
        matchesFilter = post.postType === "COMPLAINT";
      }

      if (activeFilter === "REGULAR") {
        matchesFilter = post.postType === "REGULAR";
      }

      if (activeFilter === "RESOLVED") {
        matchesFilter = post.complaintStatus === "RESOLVED";
      }

      if (activeFilter === "PENDING") {
        matchesFilter =
          post.postType === "COMPLAINT" &&
          post.complaintStatus !== "RESOLVED";
      }

      const searchableText = [
        post.title,
        post.description,
        post.authorName,
        post.username,
        post.areaName,
        post.categoryName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesFilter && searchableText.includes(query);
    });
  }, [posts, search, activeFilter]);

  const headings = {
    ALL: "Latest Posts",
    COMPLAINT: "Complaints",
    REGULAR: "Community Posts",
    RESOLVED: "Resolved Issues",
    PENDING: "Pending Issues",
  };

  return (
    <div className="min-h-screen bg-bg text-text">

      <Navbar
        search={search}
        setSearch={setSearch}
        onMenuClick={() => setMobileOpen((prev) => !prev)}
        onCreate={() => navigate("/create")}
      />

      <Sidebar
        activeFilter={activeFilter}
        mobileOpen={mobileOpen}
        setActiveFilter={(value) => {
          setActiveFilter(value);
          setMobileOpen(false);
        }}
      />

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 top-14 z-30 bg-black/50 lg:hidden"
        />
      )}

      <main className="pt-14 lg:ml-[260px]">

        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-6 px-4 py-4 xl:grid-cols-[minmax(0,1fr)_300px]">

          <section className="min-w-0">

            <LocationFilter onAreaChange={setAreaId} />

            <div className="flex items-center justify-between border-b border-border py-3">

              <h1 className="text-sm font-semibold">
                {headings[activeFilter]}
              </h1>

              <button
                onClick={() => setRefreshKey((prev) => prev + 1)}
                className="flex items-center gap-2 rounded-full px-3 py-2 text-xs text-muted hover:bg-surface-hover"
              >
                <RefreshCw size={15} />
                Refresh
              </button>

            </div>

            {loading ? (

              <div className="flex items-center justify-center gap-3 py-24 text-muted">
                <LoaderCircle
                  size={24}
                  className="animate-spin"
                />
                Loading posts...
              </div>

            ) : error ? (

              <div className="py-16 text-center">

                <p className="text-sm text-red-500">
                  {error}
                </p>

                <button
                  onClick={() => setRefreshKey((prev) => prev + 1)}
                  className="mt-4 rounded-full bg-accent px-5 py-2 text-sm text-white"
                >
                  Try again
                </button>

              </div>

            ) : filteredPosts.length === 0 ? (

              <div className="py-24 text-center text-muted">

                <h2 className="text-lg font-semibold">
                  No posts found
                </h2>

                <p className="mt-2 text-sm">
                  Try changing your search or filters.
                </p>

              </div>

            ) : (

              <div className="space-y-1">

                {filteredPosts.map((post) => (
                  <ComplaintCard
                    key={post.postId}
                    post={post}
                  />
                ))}

              </div>

            )}

          </section>

          <RightSidebar />

        </div>

      </main>

    </div>
  );
}