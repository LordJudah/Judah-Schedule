// API calls use relative URLs since frontend and backend are on the same server
const API_BASE = '';

export const api = {
  // Auth
  async checkAuth() {
    const response = await fetch(`${API_BASE}/auth/status`, {
      credentials: 'include'
    });
    return response.json();
  },

  // Content operations
  async getContent() {
    const response = await fetch(`${API_BASE}/api/content`, {
      credentials: 'include'
    });
    if (!response.ok) throw new Error('Failed to fetch content');
    return response.json();
  },

  async addContent(data: any) {
    const response = await fetch(`${API_BASE}/api/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to add content');
    return response.json();
  },

  async updateContent(queueId: string, data: any) {
    const response = await fetch(`${API_BASE}/api/content/${queueId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to update content');
    return response.json();
  },

  async deleteContent(queueId: string) {
    const response = await fetch(`${API_BASE}/api/content/${queueId}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    if (!response.ok) throw new Error('Failed to delete content');
    return response.json();
  },

  async publishNow(queueId: string) {
    const response = await fetch(`${API_BASE}/api/content/${queueId}/publish`, {
      method: 'POST',
      credentials: 'include'
    });
    if (!response.ok) throw new Error('Failed to trigger publish');
    return response.json();
  },

  // File upload
  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}/api/files/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData
    });
    if (!response.ok) throw new Error('Failed to upload file');
    return response.json();
  }
};
