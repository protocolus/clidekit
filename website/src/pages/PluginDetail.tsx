import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

export default function PluginDetail() {
  const { name } = useParams<{ name: string }>();
  const [plugin, setPlugin] = useState<any>(null);
  const [components, setComponents] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlugin();
  }, [name]);

  const loadPlugin = async () => {
    try {
      const response = await fetch('/repo/.claude-plugin/marketplace.json');
      const marketplace = await response.json();
      const foundPlugin = marketplace.plugins.find((p: any) => p.name === name);

      if (foundPlugin) {
        setPlugin(foundPlugin);

        // Group components by type
        const grouped: any = {
          agents: foundPlugin.agents || [],
          commands: foundPlugin.commands || [],
          mcpServers: foundPlugin.mcpServers || [],
          hooks: foundPlugin.hooks || [],
          settings: foundPlugin.settings || [],
          skills: foundPlugin.skills || [],
        };

        setComponents(grouped);
      }
    } catch (error) {
      console.error('Failed to load plugin:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!plugin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Plugin not found</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-800">
            ← Back to marketplace
          </Link>
        </div>
      </div>
    );
  }

  const getFileName = (path: string) => {
    return path.split('/').pop()?.replace('.md', '').replace('.json', '') || '';
  };

  const totalComponents =
    (components.agents?.length || 0) +
    (components.commands?.length || 0) +
    (components.mcpServers?.length || 0) +
    (components.hooks?.length || 0) +
    (components.settings?.length || 0) +
    (components.skills?.length || 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link to="/" className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block">
            ← Back to marketplace
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{plugin.name}</h1>
          <p className="mt-1 text-gray-600">{plugin.description}</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold mb-3">Installation</h2>
          <div className="bg-white rounded p-4 font-mono text-sm">
            <div className="mb-2"># Add the marketplace (one time):</div>
            <div className="text-blue-600 mb-4">/plugin marketplace add protocolus/clidekit</div>
            <div className="mb-2"># Then in Claude Code, run:</div>
            <div className="text-blue-600">/plugin</div>
            <div className="mt-2 text-gray-600"># Select "{plugin.name}" to install</div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Plugin Information</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-600">Version</div>
              <div className="font-medium">{plugin.version}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Author</div>
              <div className="font-medium">{plugin.author?.name || 'Unknown'}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">License</div>
              <div className="font-medium">{plugin.license}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Components</div>
              <div className="font-medium">{totalComponents}</div>
            </div>
          </div>

          {plugin.keywords && plugin.keywords.length > 0 && (
            <div className="mt-4">
              <div className="text-sm text-gray-600 mb-2">Keywords</div>
              <div className="flex flex-wrap gap-2">
                {plugin.keywords.map((keyword: string) => (
                  <span key={keyword} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Components in this Plugin</h2>

          <div className="space-y-6">
            {components.agents?.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm mr-2">Agents</span>
                  <span className="text-gray-600 text-base">({components.agents.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {components.agents.map((path: string) => (
                    <div key={path} className="border rounded p-3 bg-gray-50">
                      <div className="font-mono text-sm text-gray-700">{getFileName(path)}</div>
                      <div className="text-xs text-gray-500 mt-1">{path}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {components.commands?.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm mr-2">Commands</span>
                  <span className="text-gray-600 text-base">({components.commands.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {components.commands.map((path: string) => (
                    <div key={path} className="border rounded p-3 bg-gray-50">
                      <div className="font-mono text-sm text-gray-700">{getFileName(path)}</div>
                      <div className="text-xs text-gray-500 mt-1">{path}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {components.mcpServers?.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm mr-2">MCPs</span>
                  <span className="text-gray-600 text-base">({components.mcpServers.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {components.mcpServers.map((path: string) => (
                    <div key={path} className="border rounded p-3 bg-gray-50">
                      <div className="font-mono text-sm text-gray-700">{getFileName(path)}</div>
                      <div className="text-xs text-gray-500 mt-1">{path}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {components.hooks?.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm mr-2">Hooks</span>
                  <span className="text-gray-600 text-base">({components.hooks.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {components.hooks.map((path: string) => (
                    <div key={path} className="border rounded p-3 bg-gray-50">
                      <div className="font-mono text-sm text-gray-700">{getFileName(path)}</div>
                      <div className="text-xs text-gray-500 mt-1">{path}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {components.settings?.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm mr-2">Settings</span>
                  <span className="text-gray-600 text-base">({components.settings.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {components.settings.map((path: string) => (
                    <div key={path} className="border rounded p-3 bg-gray-50">
                      <div className="font-mono text-sm text-gray-700">{getFileName(path)}</div>
                      <div className="text-xs text-gray-500 mt-1">{path}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {components.skills?.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-sm mr-2">Skills</span>
                  <span className="text-gray-600 text-base">({components.skills.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {components.skills.map((path: string) => (
                    <div key={path} className="border rounded p-3 bg-gray-50">
                      <div className="font-mono text-sm text-gray-700">{getFileName(path)}</div>
                      <div className="text-xs text-gray-500 mt-1">{path}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {totalComponents === 0 && (
              <div className="text-center py-8 text-gray-500">No components in this plugin</div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-gray-600 text-sm">
          <p>Powered by Clidekit • Curated Claude Code Marketplace</p>
        </div>
      </footer>
    </div>
  );
}
