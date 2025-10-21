import { useState } from 'react';
import api from '../utils/api';

export default function Import() {
  const [url, setUrl] = useState('');
  const [sourceType, setSourceType] = useState('aitmpl');
  const [preview, setPreview] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  const handlePreview = async () => {
    if (!url.trim()) {
      alert('Please enter a URL');
      return;
    }

    setLoading(true);
    setPreview(null);

    try {
      const { data } = await api.post('/import/preview', { url });
      setPreview(data);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to preview');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!url.trim()) {
      alert('Please enter a URL');
      return;
    }

    setImporting(true);

    try {
      const { data } = await api.post('/import/from-url', { url, sourceType });
      alert(`Component "${data.component.name}" imported successfully!`);
      setUrl('');
      setPreview(null);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to import');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="px-4 sm:px-0">
      <h2 className="text-2xl font-bold mb-6">Import Components</h2>

      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium mb-4">Import from URL</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Source Type</label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
            >
              <option value="aitmpl">aitmpl.com</option>
              <option value="github">GitHub</option>
              <option value="url">Direct URL</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Component URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://raw.githubusercontent.com/..."
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm px-3 py-2 border"
            />
            <p className="mt-1 text-sm text-gray-500">
              Example: https://raw.githubusercontent.com/davila7/claude-code-templates/main/cli-tool/components/agents/development-team/frontend-developer.md
            </p>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handlePreview}
              disabled={loading}
              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Preview'}
            </button>
            <button
              onClick={handleImport}
              disabled={importing}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {importing ? 'Importing...' : 'Import Directly'}
            </button>
          </div>
        </div>
      </div>

      {preview && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium mb-4">Preview</h3>

          {preview.frontmatter && (
            <div className="mb-4 p-4 bg-gray-50 rounded">
              <h4 className="font-medium mb-2">Frontmatter</h4>
              <pre className="text-sm overflow-x-auto">{JSON.stringify(preview.frontmatter, null, 2)}</pre>
            </div>
          )}

          <div className="mb-4">
            <h4 className="font-medium mb-2">Content</h4>
            <div className="p-4 bg-gray-50 rounded max-h-96 overflow-y-auto">
              <pre className="text-sm whitespace-pre-wrap">{preview.content}</pre>
            </div>
          </div>

          <button
            onClick={handleImport}
            disabled={importing}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {importing ? 'Importing...' : 'Import This Component'}
          </button>
        </div>
      )}
    </div>
  );
}
