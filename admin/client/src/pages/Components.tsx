import { useEffect, useState } from 'react';
import api from '../utils/api';
import ComponentModal from '../components/ComponentModal';

export default function Components() {
  const [components, setComponents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ type: '', status: 'published', search: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingComponent, setEditingComponent] = useState<any>(null);

  useEffect(() => {
    loadComponents();
  }, [filter]);

  const loadComponents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter.type) params.append('type', filter.type);
      if (filter.status) params.append('status', filter.status);
      if (filter.search) params.append('search', filter.search);

      const { data } = await api.get(`/components?${params}`);
      setComponents(data.components);
    } catch (error) {
      console.error('Failed to load components:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this component?')) return;

    try {
      await api.delete(`/components/${id}`);
      loadComponents();
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('Failed to delete component');
    }
  };

  const handlePublish = async (id: number) => {
    try {
      await api.post(`/components/${id}/publish`);
      loadComponents();
    } catch (error) {
      console.error('Failed to publish:', error);
      alert('Failed to publish component');
    }
  };

  return (
    <div className="px-4 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Components</h2>
        <button
          onClick={() => {
            setEditingComponent(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Add Component
        </button>
      </div>

      <div className="bg-white shadow rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            value={filter.type}
            onChange={(e) => setFilter({ ...filter, type: e.target.value })}
            className="rounded-md border-gray-300 shadow-sm px-3 py-2 border"
          >
            <option value="">All Types</option>
            <option value="agent">Agents</option>
            <option value="command">Commands</option>
            <option value="mcp">MCPs</option>
            <option value="hook">Hooks</option>
            <option value="setting">Settings</option>
            <option value="skill">Skills</option>
          </select>

          <select
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            className="rounded-md border-gray-300 shadow-sm px-3 py-2 border"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <input
            type="text"
            placeholder="Search..."
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            className="rounded-md border-gray-300 shadow-sm px-3 py-2 border md:col-span-2"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="bg-white shadow overflow-hidden rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {components.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No components found
                  </td>
                </tr>
              ) : (
                components.map((component) => (
                  <tr key={component.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{component.name}</div>
                      {component.description && (
                        <div className="text-sm text-gray-500 truncate max-w-xs">{component.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                        {component.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{component.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          component.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {component.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {component.original_marketplace || 'Manual'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => {
                          setEditingComponent(component);
                          setModalOpen(true);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </button>
                      {component.status === 'draft' && (
                        <button onClick={() => handlePublish(component.id)} className="text-green-600 hover:text-green-900">
                          Publish
                        </button>
                      )}
                      <button onClick={() => handleDelete(component.id)} className="text-red-600 hover:text-red-900">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <ComponentModal
          component={editingComponent}
          onClose={() => {
            setModalOpen(false);
            setEditingComponent(null);
          }}
          onSave={() => {
            setModalOpen(false);
            setEditingComponent(null);
            loadComponents();
          }}
        />
      )}
    </div>
  );
}
