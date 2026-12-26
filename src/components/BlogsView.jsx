import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { blogsApi, uploadApi } from "../services/api";
import "../styles/Blogs.css";

const BLOG_CATEGORIES = [
  "Travel Tips",
  "Destination Guide",
  "Adventure",
  "Heritage & Culture",
  "Food & Cuisine",
  "Luxury Travel",
  "Budget Travel",
  "Weekend Getaways",
  "Honeymoon",
  "Family Travel",
  "Solo Travel",
  "Photography",
  "News & Updates",
];

const STATUS_OPTS = ["DRAFT", "PUBLISHED", "ARCHIVED"];

const statusClass = {
  PUBLISHED: "status-published",
  DRAFT: "status-draft",
  ARCHIVED: "status-archived",
};

const statusLabel = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

function generateSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const emptyForm = {
  title: "",
  slug: "",
  description: "",
  image: "",
  images: [], // array of gallery image URLs
  category: "Travel Tips",
  destination: "",
  author: "RS Holidays Team",
  tags: "",
  status: "DRAFT",
  featured: false,
  metaTitle: "",
  metaDesc: "",
};

export function BlogsView({ currentView, setCurrentView, searchQuery: globalSearch = "" }) {
  // State
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "table"
  const itemsPerPage = 9;

  // Active Selections
  const [editingBlog, setEditingBlog] = useState(null);
  const [viewingBlog, setViewingBlog] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form
  const [formData, setFormData] = useState(emptyForm);
  const [autoSlug, setAutoSlug] = useState(true);

  // Gallery & Image Upload State
  const coverFileInputRef = useRef(null);
  const galleryFileInputRef = useRef(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");

  // Toast
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  const triggerToast = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 3500);
  };

  // ── Load blogs ──────────────────────────────────────────────────────
  const loadBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await blogsApi.getAll({ limit: 100 });
      setBlogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || "Failed to load blogs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  // ── Filtering ────────────────────────────────────────────────────────
  const effectiveSearch = (globalSearch || localSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return blogs.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (categoryFilter !== "All" && b.category !== categoryFilter) return false;
      if (effectiveSearch) {
        return (
          b.title.toLowerCase().includes(effectiveSearch) ||
          (b.author || "").toLowerCase().includes(effectiveSearch) ||
          (b.category || "").toLowerCase().includes(effectiveSearch) ||
          (b.destination || "").toLowerCase().includes(effectiveSearch) ||
          (b.tags || "").toLowerCase().includes(effectiveSearch)
        );
      }
      return true;
    });
  }, [blogs, statusFilter, categoryFilter, effectiveSearch]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  // ── KPI Counts ───────────────────────────────────────────────────────
  const kpi = useMemo(
    () => ({
      total: blogs.length,
      published: blogs.filter((b) => b.status === "PUBLISHED").length,
      draft: blogs.filter((b) => b.status === "DRAFT").length,
      featured: blogs.filter((b) => b.featured).length,
    }),
    [blogs]
  );

  // ── Open Page Handlers (Dedicated Pages, NOT Modals) ─────────────────
  const openCreatePage = () => {
    setEditingBlog(null);
    setFormData(emptyForm);
    setAutoSlug(true);
    if (setCurrentView) setCurrentView("add-blog");
  };

  const openEditPage = (blog) => {
    setEditingBlog(blog);
    let parsedImages = [];
    if (blog.images) {
      if (Array.isArray(blog.images)) {
        parsedImages = blog.images;
      } else {
        try {
          const parsed = JSON.parse(blog.images);
          if (Array.isArray(parsed)) parsedImages = parsed;
        } catch {
          parsedImages = String(blog.images).split(",").map((s) => s.trim()).filter(Boolean);
        }
      }
    }
    setFormData({
      title: blog.title || "",
      slug: blog.slug || "",
      description: blog.description || "",
      image: blog.image || "",
      images: parsedImages,
      category: blog.category || "Travel Tips",
      destination: blog.destination || "",
      author: blog.author || "RS Holidays Team",
      tags: blog.tags || "",
      status: blog.status || "DRAFT",
      featured: blog.featured || false,
      metaTitle: blog.metaTitle || "",
      metaDesc: blog.metaDesc || "",
    });
    setAutoSlug(false);
    if (setCurrentView) setCurrentView("add-blog");
  };

  const handleBackToList = () => {
    setEditingBlog(null);
    if (setCurrentView) setCurrentView("all-blogs");
  };

  // ── Image Upload & Gallery Handlers ──────────────────────────────────
  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const res = await uploadApi.uploadSingle(file);
      if (res?.url) {
        setFormData((prev) => ({ ...prev, image: res.url }));
        triggerToast("Cover image uploaded successfully!");
      }
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({ ...prev, image: reader.result }));
        triggerToast("Cover image loaded from device!", "info");
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingCover(false);
      if (coverFileInputRef.current) coverFileInputRef.current.value = "";
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    try {
      const res = await uploadApi.uploadMultiple(files);
      const newUrls = res?.urls || [];
      if (newUrls.length > 0) {
        setFormData((prev) => ({
          ...prev,
          images: [...(Array.isArray(prev.images) ? prev.images : []), ...newUrls],
        }));
        triggerToast(`${newUrls.length} image(s) added to gallery!`);
      }
    } catch {
      const readers = files.map(
        (f) =>
          new Promise((resolve) => {
            const r = new FileReader();
            r.onload = () => resolve(r.result);
            r.readAsDataURL(f);
          })
      );
      const base64List = await Promise.all(readers);
      setFormData((prev) => ({
        ...prev,
        images: [...(Array.isArray(prev.images) ? prev.images : []), ...base64List],
      }));
      triggerToast(`${base64List.length} image(s) loaded from device gallery!`, "info");
    } finally {
      setUploadingGallery(false);
      if (galleryFileInputRef.current) galleryFileInputRef.current.value = "";
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    setFormData((prev) => ({
      ...prev,
      images: [...(Array.isArray(prev.images) ? prev.images : []), url],
    }));
    setGalleryUrlInput("");
    triggerToast("Image added to gallery!");
  };

  const handleRemoveGalleryImage = (idx) => {
    setFormData((prev) => ({
      ...prev,
      images: (Array.isArray(prev.images) ? prev.images : []).filter((_, i) => i !== idx),
    }));
  };

  const handleSetAsCover = (url) => {
    setFormData((prev) => ({ ...prev, image: url }));
    triggerToast("Set as featured cover image!");
  };

  // ── Form Handlers ────────────────────────────────────────────────────
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;

    setFormData((prev) => {
      const next = { ...prev, [name]: val };
      if (name === "title" && autoSlug) {
        next.slug = generateSlug(value);
      }
      return next;
    });
  };

  // ── Submit ────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Title is required.");
      return;
    }
    if (!formData.description.trim()) {
      alert("Content/description is required.");
      return;
    }

    const galleryArray = Array.isArray(formData.images)
      ? formData.images.filter(Boolean)
      : [];

    setSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        slug: formData.slug.trim() || undefined,
        description: formData.description.trim(),
        image: formData.image?.trim() || null,
        images: galleryArray.length > 0 ? JSON.stringify(galleryArray) : null,
        category: formData.category,
        destination: formData.destination.trim() || null,
        author: formData.author.trim() || "RS Holidays Team",
        tags: formData.tags.trim() || null,
        status: formData.status,
        featured: formData.featured,
        metaTitle: formData.metaTitle.trim() || null,
        metaDesc: formData.metaDesc.trim() || null,
        publishedAt: formData.status === "PUBLISHED" ? new Date().toISOString() : null,
      };

      if (editingBlog) {
        await blogsApi.update(editingBlog.id, payload);
        triggerToast(`Blog "${formData.title}" updated successfully!`);
      } else {
        await blogsApi.create(payload);
        triggerToast(`Blog "${formData.title}" published!`);
      }

      handleBackToList();
      await loadBlogs();
    } catch (err) {
      alert(err.message || "Failed to save blog post");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Quick Status Toggle ───────────────────────────────────────────────
  const handleQuickStatus = async (blog, newStatus) => {
    try {
      await blogsApi.update(blog.id, {
        status: newStatus,
        publishedAt: newStatus === "PUBLISHED" ? new Date().toISOString() : undefined,
      });
      triggerToast(`"${blog.title}" marked as ${statusLabel[newStatus]}`);
      await loadBlogs();
    } catch (err) {
      alert(err.message || "Status update failed");
    }
  };

  // ── Featured Toggle ───────────────────────────────────────────────────
  const handleToggleFeatured = async (blog) => {
    try {
      await blogsApi.update(blog.id, { featured: !blog.featured });
      triggerToast(`"${blog.title}" ${!blog.featured ? "marked as featured" : "removed from featured"}`);
      await loadBlogs();
    } catch (err) {
      alert(err.message || "Failed to update featured status");
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      await blogsApi.delete(deleteModal.id);
      triggerToast(`Blog "${deleteModal.title}" deleted.`, "danger");
      setDeleteModal(null);
      await loadBlogs();
    } catch (err) {
      alert(err.message || "Failed to delete blog");
    }
  };

  const fmtDate = (ds) => {
    if (!ds) return "—";
    return new Date(ds).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const isCreateOrEditMode = currentView === "add-blog" || editingBlog !== null;

  return (
    <div className="blogs-page-container">
      {/* ── Toast ── */}
      {toast.show && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 9999 }}>
          <div
            className={`toast show text-white border-0 shadow-lg align-items-center ${
              toast.type === "danger" ? "bg-danger" : "bg-dark"
            }`}
            role="alert"
          >
            <div className="d-flex">
              <div className="toast-body d-flex align-items-center gap-2">
                <i
                  className={`bi ${
                    toast.type === "danger" ? "bi-trash-fill" : "bi-check-circle-fill text-success"
                  } fs-5`}
                />
                <span>{toast.msg}</span>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                onClick={() => setToast((t) => ({ ...t, show: false }))}
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          PAGE 1: DEDICATED WRITE / EDIT BLOG POST PAGE (NOT A MODAL)
          ========================================================= */}
      {isCreateOrEditMode ? (
        <div className="add-blog-page-section">
          {/* Breadcrumb & Header Banner */}
          <div className="pdf-preset-banner">
            <nav className="pkg-breadcrumb" aria-label="breadcrumb">
              <span style={{ cursor: "pointer" }} onClick={handleBackToList}>
                Blog Posts
              </span>
              <span>&gt;</span>
              <span className="active">
                {editingBlog ? `Edit Post — "${editingBlog.title.substring(0, 30)}..."` : "Write New Blog Post"}
              </span>
            </nav>

            <div className="pkg-header-row">
              <div>
                <h1 className="pkg-header-title">
                  {editingBlog ? "Edit Blog Post" : "Write New Blog Post"}
                </h1>
                <p className="pkg-header-subtitle">
                  {editingBlog
                    ? "Update article content, metadata, media, and publishing status in the database."
                    : "Create, format, and publish travel stories, destination guides, and articles for RS Holidays."}
                </p>
              </div>
              <button type="button" className="back-to-packages-btn" onClick={handleBackToList}>
                <i className="bi bi-arrow-left" />
                <span>Back to All Posts</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-4 mb-4">
              {/* Left Column: Post Content */}
              <div className="col-lg-8">
                {/* Section 1: Main Content */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      1
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Article Content & Details</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Post Title <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        name="title"
                        required
                        placeholder="e.g. 10 Must-Visit Hidden Gems in Kasol & Parvati Valley"
                        value={formData.title}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <label className="form-label fw-bold mb-0">URL Slug</label>
                        <span
                          className={`badge ${autoSlug ? "bg-success" : "bg-secondary"}`}
                          style={{ fontSize: "0.7rem", cursor: "pointer" }}
                          onClick={() => setAutoSlug((v) => !v)}
                        >
                          {autoSlug ? "Auto-Generated" : "Custom Manual"} (click to toggle)
                        </span>
                      </div>
                      <div className="input-group">
                        <span className="input-group-text text-muted">/blog/</span>
                        <input
                          type="text"
                          className="form-control"
                          name="slug"
                          placeholder="auto-generated-slug-from-title"
                          value={formData.slug}
                          readOnly={autoSlug}
                          onChange={handleFormChange}
                          style={autoSlug ? { background: "#f8fafc", color: "#64748b" } : {}}
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Full Article Content <span className="text-danger">*</span>
                      </label>
                      <textarea
                        className="form-control"
                        name="description"
                        required
                        rows={12}
                        placeholder="Write the full blog post content here. You can use standard text and HTML tags (e.g. <h3>, <p>, <ul>, <strong>) for rich formatting..."
                        value={formData.description}
                        onChange={handleFormChange}
                        style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.9rem", lineHeight: 1.6 }}
                      />
                      <div className="d-flex justify-content-between text-muted mt-2 small">
                        <span>HTML markup is fully supported.</span>
                        <span>{formData.description.length} characters</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: SEO Meta Settings */}
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      2
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Search Engine Optimization (SEO)</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Meta Title (Browser Tab & Search Snippet)</label>
                      <input
                        type="text"
                        className="form-control"
                        name="metaTitle"
                        placeholder="e.g. Kasol Travel Guide 2026 | RS Holidays"
                        maxLength={200}
                        value={formData.metaTitle}
                        onChange={handleFormChange}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-bold">Meta Description (Search Results Summary)</label>
                      <textarea
                        className="form-control"
                        name="metaDesc"
                        rows={3}
                        maxLength={500}
                        placeholder="Brief 150-160 character summary that appears under the link in search engine results..."
                        value={formData.metaDesc}
                        onChange={handleFormChange}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Classification, Media, Publishing */}
              <div className="col-lg-4">
                {/* Section 3: Classification & Author */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      3
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Category & Author</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Category <span className="text-danger">*</span></label>
                      <select
                        className="form-select"
                        name="category"
                        value={formData.category}
                        onChange={handleFormChange}
                      >
                        {BLOG_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Author Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="author"
                        placeholder="e.g. RS Holidays Team"
                        value={formData.author}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Destination (Optional)</label>
                      <input
                        type="text"
                        className="form-control"
                        name="destination"
                        placeholder="e.g. Kasol, Himachal Pradesh"
                        value={formData.destination}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div>
                      <label className="form-label fw-bold">Tags (Comma-separated)</label>
                      <input
                        type="text"
                        className="form-control"
                        name="tags"
                        placeholder="e.g. mountains, trekking, kasol, food"
                        value={formData.tags}
                        onChange={handleFormChange}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Featured Cover Image */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                        style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                      >
                        4
                      </span>
                      <h5 className="fw-bold mb-0 text-dark">Featured Cover Image</h5>
                    </div>
                    {formData.image && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setFormData((prev) => ({ ...prev, image: "" }))}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="card-body p-4">
                    {/* File Upload Trigger */}
                    <input
                      type="file"
                      ref={coverFileInputRef}
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleCoverUpload}
                    />
                    <div className="d-flex gap-2 mb-3">
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm d-flex align-items-center gap-2 flex-grow-1 justify-content-center py-2"
                        onClick={() => coverFileInputRef.current?.click()}
                        disabled={uploadingCover}
                      >
                        {uploadingCover ? (
                          <>
                            <span className="spinner-border spinner-border-sm" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-cloud-arrow-up-fill" />
                            Choose from Device / Gallery
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold small text-muted">Or Enter Image URL</label>
                      <input
                        type="url"
                        className="form-control"
                        name="image"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={formData.image || ""}
                        onChange={handleFormChange}
                      />
                    </div>

                    {formData.image ? (
                      <div className="rounded overflow-hidden border shadow-sm position-relative" style={{ height: "180px" }}>
                        <img
                          src={formData.image}
                          alt="Cover Preview"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          onError={(e) => {
                            e.target.parentElement.style.display = "none";
                          }}
                        />
                        <span
                          className="badge bg-dark bg-opacity-75 position-absolute bottom-0 start-0 m-2"
                          style={{ fontSize: "0.75rem" }}
                        >
                          Cover Image
                        </span>
                      </div>
                    ) : (
                      <div
                        className="bg-light rounded border d-flex align-items-center justify-content-center text-muted"
                        style={{ height: "130px", cursor: "pointer" }}
                        onClick={() => coverFileInputRef.current?.click()}
                      >
                        <div className="text-center">
                          <i className="bi bi-image fs-2 d-block mb-1 text-danger" />
                          <span className="small">Click to pick photo from device or paste URL</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section 4b: Gallery Images */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                        style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                      >
                        <i className="bi bi-camera-fill" style={{ fontSize: "0.85rem" }} />
                      </span>
                      <h5 className="fw-bold mb-0 text-dark">Blog Photo Gallery</h5>
                    </div>
                    {Array.isArray(formData.images) && formData.images.length > 0 && (
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-danger bg-opacity-10 text-danger fw-bold">
                          {formData.images.length} {formData.images.length === 1 ? "photo" : "photos"}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger py-0 px-2"
                          style={{ fontSize: "0.75rem" }}
                          onClick={() => setFormData((prev) => ({ ...prev, images: [] }))}
                        >
                          Clear All
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="card-body p-4">
                    {/* Hidden Multi-file input */}
                    <input
                      type="file"
                      ref={galleryFileInputRef}
                      accept="image/*"
                      multiple
                      style={{ display: "none" }}
                      onChange={handleGalleryUpload}
                    />

                    {/* Big upload dropzone button */}
                    <div
                      className="border border-2 border-dashed rounded-3 p-3 text-center mb-3 bg-light"
                      style={{ borderColor: "#fecdd3", cursor: "pointer" }}
                      onClick={() => galleryFileInputRef.current?.click()}
                    >
                      <i className="bi bi-images fs-2 text-danger d-block mb-1" />
                      <strong className="text-dark d-block">Choose Photos from Device Gallery</strong>
                      <span className="text-muted small">
                        Click here to select multiple photos from your device at once
                      </span>
                      {uploadingGallery && (
                        <div className="mt-2 text-danger small">
                          <span className="spinner-border spinner-border-sm me-1" />
                          Uploading gallery photos...
                        </div>
                      )}
                    </div>

                    {/* Or URL input */}
                    <div className="input-group mb-3">
                      <input
                        type="url"
                        className="form-control"
                        placeholder="Or paste an image URL..."
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddGalleryUrl();
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={handleAddGalleryUrl}
                      >
                        + Add to Gallery
                      </button>
                    </div>

                    {/* Visual Gallery Grid */}
                    {Array.isArray(formData.images) && formData.images.length > 0 ? (
                      <div className="row g-2">
                        {formData.images.map((imgUrl, idx) => (
                          <div className="col-4" key={idx}>
                            <div className="border rounded overflow-hidden shadow-sm position-relative bg-white">
                              <div style={{ height: "85px", background: "#f8fafc" }}>
                                <img
                                  src={imgUrl}
                                  alt={`Gallery ${idx + 1}`}
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  onError={(e) => {
                                    e.target.parentElement.style.background = "#fee2e2";
                                  }}
                                />
                              </div>

                              <span
                                className="badge bg-dark bg-opacity-75 position-absolute top-0 start-0 m-1"
                                style={{ fontSize: "0.65rem" }}
                              >
                                #{idx + 1}
                              </span>

                              <div className="p-1 d-flex gap-1 justify-content-between bg-light border-top">
                                <button
                                  type="button"
                                  className="btn btn-xs btn-outline-secondary py-0 px-1"
                                  style={{ fontSize: "0.65rem" }}
                                  title="Make this photo the Cover Image"
                                  onClick={() => handleSetAsCover(imgUrl)}
                                >
                                  <i className="bi bi-star-fill text-warning me-1" /> Cover
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-xs btn-outline-danger py-0 px-1"
                                  style={{ fontSize: "0.65rem" }}
                                  title="Remove from gallery"
                                  onClick={() => handleRemoveGalleryImage(idx)}
                                >
                                  <i className="bi bi-trash" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-3 text-muted small bg-light rounded border border-dashed">
                        No gallery photos added yet. Choose photos from device or paste image URLs.
                      </div>
                    )}
                  </div>
                </div>

                {/* Section 5: Publication Status */}
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      5
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Publishing Status</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Status</label>
                      <select
                        className="form-select"
                        name="status"
                        value={formData.status}
                        onChange={handleFormChange}
                      >
                        <option value="DRAFT">DRAFT (Hidden from website)</option>
                        <option value="PUBLISHED">PUBLISHED (Live on website)</option>
                        <option value="ARCHIVED">ARCHIVED (Archived archive)</option>
                      </select>
                    </div>

                    <div className="form-check form-switch pt-2 border-top">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="featuredCheckSwitch"
                        name="featured"
                        checked={formData.featured}
                        onChange={handleFormChange}
                      />
                      <label className="form-check-label fw-semibold d-inline-flex align-items-center gap-1" htmlFor="featuredCheckSwitch">
                        <i className="bi bi-star-fill text-warning" /> Highlight as Featured Post
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons Footer */}
            <div className="d-flex justify-content-end gap-3 p-3 bg-white border rounded-3 shadow-sm">
              <button type="button" className="btn btn-secondary px-4" onClick={handleBackToList}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-danger px-4"
                style={{ backgroundColor: "#e11d48", borderColor: "#e11d48" }}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Saving Post...
                  </>
                ) : editingBlog ? (
                  "Save Post Changes"
                ) : (
                  "Publish Blog Post"
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* =========================================================
            PAGE 2: BLOG POSTS LIST VIEW
            ========================================================= */
        <>
          {/* Header */}
          <div className="blogs-header-row">
            <div>
              <h1 className="blogs-header-title">
                Blog Posts Management
                <span className="title-badge">{blogs.length} Posts</span>
              </h1>
              <p className="blogs-header-subtitle">
                Create, edit, and publish blog articles for the RS Holidays website.
              </p>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button
                className="btn-rs-gradient"
                style={{ backgroundColor: "#e11d48", borderColor: "#e11d48" }}
                onClick={openCreatePage}
              >
                <i className="bi bi-pencil-square" /> Write New Blog
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="blogs-stats-grid">
            <div className="blog-stat-card">
              <div className="blog-stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
                <i className="bi bi-file-text-fill" />
              </div>
              <div>
                <div className="blog-stat-label">Total Posts</div>
                <div className="blog-stat-value">{kpi.total}</div>
                <div className="blog-stat-meta">In database</div>
              </div>
            </div>
            <div className="blog-stat-card">
              <div className="blog-stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
                <i className="bi bi-globe2" />
              </div>
              <div>
                <div className="blog-stat-label">Published</div>
                <div className="blog-stat-value">{kpi.published}</div>
                <div className="blog-stat-meta">Live on website</div>
              </div>
            </div>
            <div className="blog-stat-card">
              <div className="blog-stat-icon" style={{ background: "#f8fafc", color: "#64748b" }}>
                <i className="bi bi-file-earmark-code" />
              </div>
              <div>
                <div className="blog-stat-label">Drafts</div>
                <div className="blog-stat-value">{kpi.draft}</div>
                <div className="blog-stat-meta">Pending publish</div>
              </div>
            </div>
            <div className="blog-stat-card">
              <div className="blog-stat-icon" style={{ background: "#fffbeb", color: "#d97706" }}>
                <i className="bi bi-star-fill" />
              </div>
              <div>
                <div className="blog-stat-label">Featured</div>
                <div className="blog-stat-value">{kpi.featured}</div>
                <div className="blog-stat-meta">Highlighted posts</div>
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="blogs-toolbar-wrapper">
            <div className="blogs-status-tabs">
              {["All", "PUBLISHED", "DRAFT", "ARCHIVED"].map((s) => (
                <button
                  key={s}
                  className={`blog-tab-btn ${statusFilter === s ? "active" : ""}`}
                  onClick={() => {
                    setStatusFilter(s);
                    setCurrentPage(1);
                  }}
                >
                  {s === "All" ? "All Status" : statusLabel[s] || s}
                  <span className="blog-tab-badge">
                    {s === "All" ? blogs.length : blogs.filter((b) => b.status === s).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="blogs-toolbar-row">
              <div className="blogs-search-box">
                <i className="bi bi-search blogs-search-icon" />
                <input
                  className="blogs-search-input"
                  placeholder="Search by title, author, category, destination, or tags..."
                  value={localSearch}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                {localSearch && (
                  <button
                    className="btn btn-sm btn-link text-muted position-absolute end-0 me-2"
                    style={{ textDecoration: "none" }}
                    onClick={() => setLocalSearch("")}
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                )}
              </div>

              <select
                className="blogs-filter-select"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Categories</option>
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <div className="btn-group">
                <button
                  className={`btn btn-sm ${viewMode === "cards" ? "btn-dark" : "btn-outline-secondary"}`}
                  onClick={() => setViewMode("cards")}
                  title="Grid view"
                >
                  <i className="bi bi-grid-fill" />
                </button>
                <button
                  className={`btn btn-sm ${viewMode === "table" ? "btn-dark" : "btn-outline-secondary"}`}
                  onClick={() => setViewMode("table")}
                  title="Table view"
                >
                  <i className="bi bi-list-ul" />
                </button>
              </div>
            </div>
          </div>

          {/* Listing Content */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status" />
              <p className="text-muted mt-3">Loading blog posts from database...</p>
            </div>
          ) : error ? (
            <div className="alert alert-danger d-flex align-items-center justify-content-between mx-0">
              <div>
                <i className="bi bi-exclamation-triangle-fill me-2" />
                <strong>Error:</strong> {error}
              </div>
              <button className="btn btn-sm btn-outline-danger" onClick={loadBlogs}>
                Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="blogs-table-card blogs-empty-state">
              <i className="bi bi-journal-x" />
              <h5>No Blog Posts Found</h5>
              <p>
                {blogs.length === 0
                  ? "No blog posts have been created yet."
                  : "No posts match your current filters."}
              </p>
              <button className="btn btn-danger btn-sm" onClick={openCreatePage}>
                <i className="bi bi-pencil-square me-1" /> Write First Blog Post
              </button>
            </div>
          ) : viewMode === "cards" ? (
            <>
              <div className="blogs-grid">
                {paginated.map((blog) => (
                  <div key={blog.id} className="blog-card">
                    <div className="blog-card-thumb">
                      {blog.image ? (
                        <img
                          src={blog.image}
                          alt={blog.title}
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "flex";
                          }}
                        />
                      ) : null}
                      <div className="blog-card-thumb-placeholder" style={{ display: blog.image ? "none" : "flex" }}>
                        <i className="bi bi-image" />
                      </div>
                      <span className={`blog-card-status-badge badge ${statusClass[blog.status] || "bg-secondary"}`}>
                        {statusLabel[blog.status] || blog.status}
                      </span>
                      {blog.featured && (
                        <div className="blog-card-featured-star">
                          <i className="bi bi-star-fill" />
                        </div>
                      )}
                    </div>

                    <div className="blog-card-body">
                      <div className="blog-card-category">{blog.category}</div>
                      <div className="blog-card-title">{blog.title}</div>
                      <div className="blog-card-slug">/{blog.slug}</div>
                      <div className="blog-card-excerpt">
                        {(blog.description || "").replace(/<[^>]*>/g, "").substring(0, 160)}...
                      </div>

                      <div className="blog-card-meta">
                        <div className="blog-card-author">
                          <div className="blog-card-author-avatar">{(blog.author || "R")[0].toUpperCase()}</div>
                          {blog.author}
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <div className="blog-card-views">
                            <i className="bi bi-eye-fill" /> {blog.views?.toLocaleString() || 0}
                          </div>
                          <span className="text-muted" style={{ fontSize: "0.72rem" }}>
                            {fmtDate(blog.publishedAt || blog.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="blog-card-actions">
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        title="Preview"
                        onClick={() => setViewingBlog(blog)}
                      >
                        <i className="bi bi-eye" />
                      </button>

                      <button
                        className="btn btn-sm btn-outline-primary"
                        title="Edit Post Page"
                        onClick={() => openEditPage(blog)}
                      >
                        <i className="bi bi-pencil" />
                      </button>

                      <div className="dropdown">
                        <button
                          className="btn btn-sm btn-outline-secondary dropdown-toggle"
                          data-bs-toggle="dropdown"
                          title="Change Status"
                        >
                          Status
                        </button>
                        <ul className="dropdown-menu shadow-sm">
                          {STATUS_OPTS.map((s) => (
                            <li key={s}>
                              <button className="dropdown-item small" onClick={() => handleQuickStatus(blog, s)}>
                                Mark as {statusLabel[s]}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        className={`btn btn-sm ms-auto ${blog.featured ? "btn-warning" : "btn-outline-secondary"}`}
                        title={blog.featured ? "Remove from Featured" : "Mark as Featured"}
                        onClick={() => handleToggleFeatured(blog)}
                      >
                        <i className="bi bi-star-fill" />
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        title="Delete"
                        onClick={() => setDeleteModal(blog)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                total={filtered.length}
                itemsPerPage={itemsPerPage}
                onChange={setCurrentPage}
              />
            </>
          ) : (
            <div className="blogs-table-card">
              <div className="blogs-table-wrapper">
                <table className="blogs-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title & Slug</th>
                      <th>Category</th>
                      <th>Author</th>
                      <th>Destination</th>
                      <th>Views</th>
                      <th>Status</th>
                      <th>Published</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((blog) => (
                      <tr key={blog.id}>
                        <td>
                          <span className="badge bg-light text-dark border">#{blog.id}</span>
                        </td>
                        <td style={{ maxWidth: "260px" }}>
                          <div className="fw-bold text-dark" style={{ fontSize: "0.875rem" }}>
                            {blog.featured && (
                              <i className="bi bi-star-fill text-warning me-1" style={{ fontSize: "0.7rem" }} />
                            )}
                            {blog.title}
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.72rem", fontFamily: "monospace" }}>
                            /{blog.slug}
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border" style={{ fontSize: "0.72rem" }}>
                            {blog.category}
                          </span>
                        </td>
                        <td>{blog.author}</td>
                        <td>{blog.destination || "—"}</td>
                        <td>
                          <div className="d-flex align-items-center gap-1">
                            <i className="bi bi-eye text-muted" style={{ fontSize: "0.8rem" }} />
                            {(blog.views || 0).toLocaleString()}
                          </div>
                        </td>
                        <td>
                          <div className="dropdown">
                            <button
                              className={`badge border-0 dropdown-toggle ${
                                statusClass[blog.status] || "bg-secondary"
                              }`}
                              data-bs-toggle="dropdown"
                              style={{ cursor: "pointer", padding: "5px 10px" }}
                            >
                              {statusLabel[blog.status] || blog.status}
                            </button>
                            <ul className="dropdown-menu shadow-sm">
                              {STATUS_OPTS.map((s) => (
                                <li key={s}>
                                  <button
                                    className="dropdown-item small"
                                    onClick={() => handleQuickStatus(blog, s)}
                                  >
                                    Mark as {statusLabel[s]}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </td>
                        <td>{fmtDate(blog.publishedAt || blog.createdAt)}</td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              className="btn btn-outline-secondary"
                              title="Preview"
                              onClick={() => setViewingBlog(blog)}
                            >
                              <i className="bi bi-eye" />
                            </button>
                            <button
                              className="btn btn-outline-primary"
                              title="Edit Post Page"
                              onClick={() => openEditPage(blog)}
                            >
                              <i className="bi bi-pencil" />
                            </button>
                            <button
                              className={`btn ${blog.featured ? "btn-warning" : "btn-outline-secondary"}`}
                              title="Toggle Featured"
                              onClick={() => handleToggleFeatured(blog)}
                            >
                              <i className="bi bi-star-fill" />
                            </button>
                            <button
                              className="btn btn-outline-danger"
                              title="Delete"
                              onClick={() => setDeleteModal(blog)}
                            >
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                total={filtered.length}
                itemsPerPage={itemsPerPage}
                onChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}

      {/* ── PREVIEW MODAL ── */}
      {viewingBlog && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.55)" }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Preview — {viewingBlog.title}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setViewingBlog(null)} />
              </div>
              <div className="modal-body p-0" style={{ maxHeight: "75vh", overflowY: "auto" }}>
                {viewingBlog.image && (
                  <img
                    src={viewingBlog.image}
                    alt={viewingBlog.title}
                    className="w-100"
                    style={{ height: "240px", objectFit: "cover" }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                )}
                <div className="p-4">
                  <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                    <span className={`badge ${statusClass[viewingBlog.status]}`}>
                      {statusLabel[viewingBlog.status]}
                    </span>
                    <span className="badge bg-light text-dark border">{viewingBlog.category}</span>
                    {viewingBlog.featured && (
                      <span className="badge bg-warning text-dark d-inline-flex align-items-center gap-1">
                        <i className="bi bi-star-fill" /> Featured
                      </span>
                    )}
                    {viewingBlog.destination && (
                      <span className="badge bg-light text-dark border">
                        <i className="bi bi-geo-alt-fill text-danger me-1" />
                        {viewingBlog.destination}
                      </span>
                    )}
                  </div>

                  <h3 className="fw-bold text-dark mb-1">{viewingBlog.title}</h3>
                  <div className="text-muted small mb-3">
                    By <strong>{viewingBlog.author}</strong> &nbsp;·&nbsp;
                    {fmtDate(viewingBlog.publishedAt || viewingBlog.createdAt)} &nbsp;·&nbsp;
                    <i className="bi bi-eye-fill" /> {viewingBlog.views?.toLocaleString() || 0} views
                  </div>

                  <div
                    className="blog-preview-body"
                    style={{ lineHeight: 1.8, color: "#334155", fontSize: "0.95rem" }}
                    dangerouslySetInnerHTML={{
                      __html: String(viewingBlog.description || "")
                        .replace(/<(script|style|iframe|object|embed|applet|meta|link|base)[^>]*>[\s\S]*?<\/\1>/gi, "")
                        .replace(/<(script|style|iframe|object|embed|applet|meta|link|base)[^>]*\/?>/gi, "")
                        .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
                        .replace(/\b(href|src|action)\s*=\s*(['"]?)\s*(?:javascript|vbscript|data:text\/html)[^'">\s]*/gi, "$1=$2#"),
                    }}
                  />

                  {viewingBlog.tags && (
                    <div className="mt-4 pt-3 border-top">
                      <span className="text-muted small fw-bold">Tags: </span>
                      {viewingBlog.tags.split(",").map((tag, i) => (
                        <span key={i} className="badge bg-light text-secondary border ms-1">
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-top bg-light rounded p-3 small">
                    <div className="fw-bold mb-1 text-muted">SEO Meta Details</div>
                    <div>
                      <strong>Slug:</strong> /blog/{viewingBlog.slug}
                    </div>
                    {viewingBlog.metaTitle && (
                      <div>
                        <strong>Meta Title:</strong> {viewingBlog.metaTitle}
                      </div>
                    )}
                    {viewingBlog.metaDesc && (
                      <div>
                        <strong>Meta Desc:</strong> {viewingBlog.metaDesc}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setViewingBlog(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const b = viewingBlog;
                    setViewingBlog(null);
                    openEditPage(b);
                  }}
                >
                  <i className="bi bi-pencil me-1" /> Edit Post Page
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE MODAL ── */}
      {deleteModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.55)" }}>
          <div className="modal-dialog modal-sm modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg text-center p-3">
              <div className="modal-body">
                <i className="bi bi-exclamation-triangle-fill text-danger fs-1 mb-2 d-block" />
                <h5 className="fw-bold">Delete Blog Post?</h5>
                <p className="text-muted small mb-3">
                  Are you sure you want to permanently delete
                  <br />
                  <strong>"{deleteModal.title}"</strong>?
                  <br />
                  This action cannot be undone.
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <button className="btn btn-sm btn-light border" onClick={() => setDeleteModal(null)}>
                    Cancel
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={handleDelete}>
                    Yes, Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Pagination Helper ─────────────────────────────────────────────────────────
function PaginationControls({ currentPage, totalPages, total, itemsPerPage, onChange }) {
  const from = (currentPage - 1) * itemsPerPage + 1;
  const to = Math.min(total, currentPage * itemsPerPage);

  return (
    <div className="blogs-pagination-row">
      <span className="text-muted small">
        Showing {from}–{to} of {total} posts
      </span>
      <div className="d-flex gap-1">
        <button
          className="btn btn-sm btn-outline-secondary"
          disabled={currentPage <= 1}
          onClick={() => onChange((p) => p - 1)}
        >
          Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
          .reduce((acc, p, idx, arr) => {
            if (idx > 0 && arr[idx - 1] !== p - 1) acc.push("...");
            acc.push(p);
            return acc;
          }, [])
          .map((p, i) =>
            p === "..." ? (
              <button key={`e${i}`} className="btn btn-sm btn-outline-secondary" disabled>
                …
              </button>
            ) : (
              <button
                key={p}
                className={`btn btn-sm ${p === currentPage ? "btn-danger" : "btn-outline-secondary"}`}
                style={p === currentPage ? { backgroundColor: "#e11d48", borderColor: "#e11d48" } : {}}
                onClick={() => onChange(p)}
              >
                {p}
              </button>
            )
          )}
        <button
          className="btn btn-sm btn-outline-secondary"
          disabled={currentPage >= totalPages}
          onClick={() => onChange((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default BlogsView;
