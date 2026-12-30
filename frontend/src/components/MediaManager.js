import React, { useState, useEffect, useCallback } from 'react';
import API_BASE from '../config/api';
import { MEDIA_CATEGORIES } from '../config/mediaCategories';
import { getImageUrl, compressImageFiles } from '../utils/imageUtils';

export default function MediaManager({
  getAuthHeaders,
  can,
  showMessage,
}) {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(MEDIA_CATEGORIES[0]);
  const [eventDate, setEventDate] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(true);
  const [coverImage, setCoverImage] = useState('');
  const [photos, setPhotos] = useState([]); // [{ url, caption }]
  const [newPhotoFiles, setNewPhotoFiles] = useState([]); // File[]
  const [youtubeVideos, setYoutubeVideos] = useState([]); // [{ videoId, title, thumbnail, url, embedUrl, caption }]
  const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
  const [fetchingYt, setFetchingYt] = useState(false);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/media?all=true`, {
        headers: getAuthHeaders(false),
      });
      if (res.ok) {
        const data = await res.json();
        setAlbums(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error('Failed to load media albums:', e);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    loadAlbums();
  }, [loadAlbums]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory(MEDIA_CATEGORIES[0]);
    setEventDate('');
    setDescription('');
    setDisplayOrder(0);
    setIsPublished(true);
    setCoverImage('');
    setPhotos([]);
    setNewPhotoFiles([]);
    setYoutubeVideos([]);
    setYoutubeUrlInput('');
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (album) => {
    setEditingId(album.id);
    setTitle(album.title || '');
    setCategory(album.category || MEDIA_CATEGORIES[0]);
    setEventDate(album.eventDate || '');
    setDescription(album.description || '');
    setDisplayOrder(Number.isFinite(Number(album.displayOrder)) ? Number(album.displayOrder) : 0);
    setIsPublished(album.isPublished !== false);
    setCoverImage(album.coverImage || '');
    setPhotos(
      Array.isArray(album.photos)
        ? album.photos.map((p) => (typeof p === 'string' ? { url: p, caption: '' } : { url: p.url || '', caption: p.caption || '' })).filter((p) => p.url)
        : []
    );
    setNewPhotoFiles([]);
    setYoutubeVideos(Array.isArray(album.youtubeVideos) ? album.youtubeVideos : []);
    setYoutubeUrlInput('');
    setShowForm(true);
  };

  const handleFilePick = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;
    const compressed = await compressImageFiles(picked);
    setNewPhotoFiles((prev) => [...prev, ...compressed]);
    e.target.value = '';
  };

  const handleAddYouTube = async () => {
    const raw = youtubeUrlInput.trim();
    if (!raw) return;
    setFetchingYt(true);
    try {
      const res = await fetch(`${API_BASE}/media/youtube-meta?url=${encodeURIComponent(raw)}`, {
        headers: getAuthHeaders(false),
      });
      const data = await res.json();
      if (!res.ok) {
        showMessage(data.error || 'Invalid YouTube URL', 'error');
        return;
      }
      if (youtubeVideos.some((v) => v.videoId === data.videoId)) {
        showMessage('This YouTube video is already added to the album.', 'warning');
        return;
      }
      setYoutubeVideos((prev) => [...prev, { ...data, caption: '' }]);
      setYoutubeUrlInput('');
      if (!coverImage && photos.length === 0) {
        setCoverImage(data.thumbnail);
      }
    } catch (e) {
      showMessage('Failed to fetch YouTube video details', 'error');
    } finally {
      setFetchingYt(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showMessage('Album title is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('category', category);
      fd.append('eventDate', eventDate);
      fd.append('description', description.trim());
      fd.append('displayOrder', String(Number(displayOrder) || 0));
      fd.append('isPublished', String(isPublished));
      fd.append('coverImage', coverImage);
      fd.append('photos', JSON.stringify(photos));
      fd.append('youtubeVideos', JSON.stringify(youtubeVideos));
      newPhotoFiles.forEach((file) => {
        fd.append('images', file);
      });

      const url = editingId ? `${API_BASE}/media/${editingId}` : `${API_BASE}/media`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(false),
        body: fd,
      });
      const result = await res.json();
      if (!res.ok) {
        showMessage(result.error || 'Failed to save media album', 'error');
        return;
      }
      showMessage(editingId ? 'Media album updated!' : 'Media album created!', 'success');
      setShowForm(false);
      resetForm();
      await loadAlbums();
    } catch (err) {
      showMessage('Network error while saving media album', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (album) => {
    try {
      const res = await fetch(`${API_BASE}/media/${album.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify({ isPublished: album.isPublished === false }),
      });
      if (res.ok) {
        showMessage(album.isPublished === false ? 'Album published!' : 'Album unpublished.', 'success');
        await loadAlbums();
      }
    } catch {
      showMessage('Failed to update publication status', 'error');
    }
  };

  const handleDelete = async (album) => {
    if (!window.confirm(`Delete media album "${album.title}"?`)) return;
    try {
      const res = await fetch(`${API_BASE}/media/${album.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (res.ok) {
        showMessage('Media album deleted.', 'success');
        await loadAlbums();
      } else {
        const d = await res.json();
        showMessage(d.error || 'Failed to delete album', 'error');
      }
    } catch {
      showMessage('Network error while deleting album', 'error');
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3>Media Gallery Albums</h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Manage event-wise photo albums, cover images, captions, display order, and YouTube videos.
          </p>
        </div>
        {can('media', 'add') && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + New Event Album
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="media-admin-form">
          <div className="media-admin-form-grid">
            <div className="form-group">
              <label>Event Album Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g. Shankara Jayanti Mahotsava 2026"
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {MEDIA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Event Date</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Display Order</label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief details about the event, celebrations, or discourse..."
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              id="media-album-published"
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              style={{ width: 'auto' }}
            />
            <label htmlFor="media-album-published" style={{ margin: 0 }}>
              Published (visible on public Media page)
            </label>
          </div>

          {/* Upload Multiple Photographs */}
          <div className="media-admin-subsection">
            <h4>Photographs ({photos.length} saved{newPhotoFiles.length > 0 ? `, +${newPhotoFiles.length} queued` : ''})</h4>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilePick}
            />
            {newPhotoFiles.length > 0 && (
              <div className="media-admin-queued-list">
                {newPhotoFiles.map((f, idx) => (
                  <span key={`${f.name}-${idx}`} className="media-admin-chip">
                    {f.name}
                    <button
                      type="button"
                      onClick={() => setNewPhotoFiles((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove ${f.name}`}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}

            {photos.length > 0 && (
              <div className="media-admin-photos-list">
                {photos.map((photo, idx) => {
                  const isCover = coverImage === photo.url;
                  return (
                    <div key={`${photo.url}-${idx}`} className="media-admin-photo-row">
                      <img src={getImageUrl(photo.url)} alt={photo.caption || `Photo ${idx + 1}`} />
                      <div className="media-admin-photo-fields">
                        <input
                          type="text"
                          value={photo.caption || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPhotos((prev) => prev.map((p, i) => (i === idx ? { ...p, caption: val } : p)));
                          }}
                          placeholder="Photo caption (optional)"
                        />
                        <div className="media-admin-photo-actions">
                          <button
                            type="button"
                            className={`btn btn-sm ${isCover ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setCoverImage(photo.url)}
                          >
                            {isCover ? 'Cover Image' : 'Set as Cover'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-delete"
                            onClick={() => {
                              setPhotos((prev) => prev.filter((_, i) => i !== idx));
                              if (isCover) setCoverImage('');
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* YouTube Videos */}
          <div className="media-admin-subsection">
            <h4>YouTube Videos ({youtubeVideos.length})</h4>
            <div className="media-admin-yt-add">
              <input
                type="url"
                value={youtubeUrlInput}
                onChange={(e) => setYoutubeUrlInput(e.target.value)}
                placeholder="Paste YouTube video URL (e.g. https://www.youtube.com/watch?v=...)"
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleAddYouTube}
                disabled={fetchingYt}
              >
                {fetchingYt ? 'Fetching...' : 'Add Video'}
              </button>
            </div>

            {youtubeVideos.length > 0 && (
              <div className="media-admin-photos-list">
                {youtubeVideos.map((vid, idx) => (
                  <div key={`${vid.videoId}-${idx}`} className="media-admin-photo-row">
                    <img src={vid.thumbnail} alt={vid.title} />
                    <div className="media-admin-photo-fields">
                      <input
                        type="text"
                        value={vid.title || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setYoutubeVideos((prev) => prev.map((v, i) => (i === idx ? { ...v, title: val } : v)));
                        }}
                        placeholder="Video title"
                      />
                      <input
                        type="text"
                        value={vid.caption || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setYoutubeVideos((prev) => prev.map((v, i) => (i === idx ? { ...v, caption: val } : v)));
                        }}
                        placeholder="Optional caption"
                      />
                      <div className="media-admin-photo-actions">
                        <button
                          type="button"
                          className={`btn btn-sm ${coverImage === vid.thumbnail ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => setCoverImage(vid.thumbnail)}
                        >
                          {coverImage === vid.thumbnail ? 'Cover Image' : 'Use Thumbnail as Cover'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-delete"
                          onClick={() => setYoutubeVideos((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : (editingId ? 'Update Album' : 'Create Album')}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ padding: 16 }}>Loading albums...</p>
      ) : albums.length === 0 ? (
        <p style={{ padding: 16, color: 'var(--text-muted)' }}>No media albums created yet. Click "+ New Event Album" to add one.</p>
      ) : (
        <div className="table-responsive" style={{ marginTop: 14 }}>
          <table className="erp-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Cover</th>
                <th>Title & Category</th>
                <th>Date</th>
                <th>Media</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {albums.map((album) => {
                const coverSrc = album.coverImage
                  ? (album.coverImage.startsWith('http') ? album.coverImage : getImageUrl(album.coverImage))
                  : '';
                return (
                  <tr key={album.id}>
                    <td>{album.displayOrder ?? 0}</td>
                    <td>
                      {coverSrc ? (
                        <img
                          src={coverSrc}
                          alt={album.title}
                          style={{ width: 64, height: 42, objectFit: 'cover', borderRadius: 4 }}
                        />
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>None</span>
                      )}
                    </td>
                    <td>
                      <strong>{album.title}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{album.category}</div>
                    </td>
                    <td>{album.eventDate || '—'}</td>
                    <td>
                      {(album.photos || []).length} photos, {(album.youtubeVideos || []).length} videos
                    </td>
                    <td>
                      <span className={`badge ${album.isPublished !== false ? 'badge-success' : 'badge-warning'}`}>
                        {album.isPublished !== false ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>
                      <div className="erp-action-group">
                        {can('media', 'edit') && (
                          <button type="button" className="btn btn-sm btn-edit" onClick={() => openEdit(album)}>
                            Edit
                          </button>
                        )}
                        {can('media', 'publish') && (
                          <button type="button" className="btn btn-sm btn-secondary" onClick={() => handleTogglePublish(album)}>
                            {album.isPublished !== false ? 'Unpublish' : 'Publish'}
                          </button>
                        )}
                        {can('media', 'delete') && (
                          <button type="button" className="btn btn-sm btn-delete" onClick={() => handleDelete(album)}>
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
