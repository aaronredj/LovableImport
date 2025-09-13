import React, { useState, useEffect } from "react";
import { ApiKey } from "@/api/entities";
import { WebhookEvent } from "@/api/entities";
import { Plus, Key, Trash2, Copy, Activity, AlertCircle, CheckCircle } from "lucide-react";

export default function ApiManagement() {
  const [apiKeys, setApiKeys] = useState([]);
  const [webhookEvents, setWebhookEvents] = useState([]);
  const [showNewKeyForm, setShowNewKeyForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    loadData();
    
    const handleThemeChange = () => {
      setIsDarkMode(localStorage.getItem('theme') !== 'light');
    };

    handleThemeChange();
    window.addEventListener('themeChanged', handleThemeChange);
    
    return () => {
      window.removeEventListener('themeChanged', handleThemeChange);
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [keys, events] = await Promise.all([
        ApiKey.list("-created_date"),
        WebhookEvent.list("-created_date", 50)
      ]);
      setApiKeys(keys);
      setWebhookEvents(events);
    } catch (error) {
      console.error("Error loading API data:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateApiKey = () => {
    return 'jke_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const createApiKey = async (formData) => {
    const newKey = {
      key_name: formData.get('key_name'),
      api_key: generateApiKey(),
      permissions: formData.getAll('permissions'),
      webhook_url: formData.get('webhook_url') || null,
      rate_limit: parseInt(formData.get('rate_limit')) || 1000,
      is_active: true,
      usage_count: 0
    };

    await ApiKey.create(newKey);
    setShowNewKeyForm(false);
    loadData();
  };

  const deleteApiKey = async (keyId) => {
    if (confirm('Are you sure you want to delete this API key?')) {
      await ApiKey.delete(keyId);
      loadData();
    }
  };

  const toggleKeyStatus = async (key) => {
    await ApiKey.update(key.id, { is_active: !key.is_active });
    loadData();
  };

  const themeClasses = isDarkMode ? {
    cardBg: 'bg-gray-800/50',
    border: 'border-gray-700/50',
    titleText: 'text-white',
    subtitleText: 'text-gray-400',
    inputBg: 'bg-gray-900',
    inputBorder: 'border-gray-600',
    inputText: 'text-white',
    buttonBg: 'bg-gray-700/50',
    buttonBorder: 'border-gray-600',
    buttonText: 'text-white',
    buttonHover: 'hover:bg-gray-700',
    tableHeaderText: 'text-gray-300',
    tableCellText: 'text-white',
    modalBg: 'bg-gray-800',
    modalBorder: 'border-gray-700'
  } : {
    cardBg: 'bg-white',
    border: 'border-slate-300',
    titleText: 'text-slate-900',
    subtitleText: 'text-slate-600',
    inputBg: 'bg-white',
    inputBorder: 'border-slate-300',
    inputText: 'text-slate-900',
    buttonBg: 'bg-white',
    buttonBorder: 'border-slate-300',
    buttonText: 'text-slate-800',
    buttonHover: 'hover:bg-slate-100',
    tableHeaderText: 'text-slate-900',
    tableCellText: 'text-slate-800',
    modalBg: 'bg-white',
    modalBorder: 'border-slate-300'
  };

  return (
    <div className="space-y-6">
      <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
        <h1 className={`text-2xl font-bold ${themeClasses.titleText} mb-2`}>API Management</h1>
        <p className={themeClasses.subtitleText}>Manage API keys, webhooks, and integration settings</p>
      </div>

      <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-xl font-semibold ${themeClasses.titleText}`}>API Keys</h2>
          <button
            onClick={() => setShowNewKeyForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New API Key</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${themeClasses.border}`}>
                <th className={`text-left py-3 px-4 ${themeClasses.tableHeaderText}`}>Name</th>
                <th className={`text-left py-3 px-4 ${themeClasses.tableHeaderText}`}>API Key</th>
                <th className={`text-left py-3 px-4 ${themeClasses.tableHeaderText}`}>Permissions</th>
                <th className={`text-left py-3 px-4 ${themeClasses.tableHeaderText}`}>Usage</th>
                <th className={`text-left py-3 px-4 ${themeClasses.tableHeaderText}`}>Status</th>
                <th className={`text-left py-3 px-4 ${themeClasses.tableHeaderText}`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {apiKeys.map((key) => (
                <tr key={key.id} className={`border-b ${isDarkMode ? 'border-gray-700/50 hover:bg-gray-700/30' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <td className={`py-3 px-4 ${themeClasses.tableCellText} font-medium`}>{key.key_name}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <span className={`font-mono ${isDarkMode ? 'text-gray-300' : 'text-slate-600'} text-sm`}>
                        {key.api_key.substring(0, 20)}...
                      </span>
                      <button
                        onClick={() => copyToClipboard(key.api_key)}
                        className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {key.permissions?.map((perm) => (
                        <span key={perm} className={`${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-slate-200 text-slate-700'} px-2 py-1 rounded text-xs`}>
                          {perm}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className={`py-3 px-4 ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                    {key.usage_count || 0} / {key.rate_limit}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => toggleKeyStatus(key)}
                      className={`flex items-center space-x-1 px-2 py-1 rounded text-xs ${
                        key.is_active
                          ? "bg-green-600/20 text-green-400"
                          : "bg-red-600/20 text-red-400"
                      }`}
                    >
                      {key.is_active ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                      <span>{key.is_active ? "Active" : "Inactive"}</span>
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => deleteApiKey(key.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${themeClasses.cardBg} rounded-xl p-6 border ${themeClasses.border}`}>
        <h2 className={`text-xl font-semibold ${themeClasses.titleText} mb-6`}>Recent Webhook Events</h2>
        
        <div className="space-y-3">
          {webhookEvents.slice(0, 10).map((event) => (
            <div key={event.id} className={`${isDarkMode ? 'bg-gray-700/30' : 'bg-slate-100'} rounded-lg p-4 flex items-center justify-between`}>
              <div className="flex items-center space-x-4">
                <div className={`w-3 h-3 rounded-full ${
                  event.sent ? 'bg-green-400' : event.error_message ? 'bg-red-400' : 'bg-yellow-400'
                }`}></div>
                <div>
                  <div className={`${themeClasses.tableCellText} font-medium`}>{event.event_type}</div>
                  <div className={`${themeClasses.subtitleText} text-sm`}>
                    Opportunity: {event.opportunity_id} • Stage: {event.stage}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`${themeClasses.tableCellText} text-sm`}>
                  {event.response_code && `HTTP ${event.response_code}`}
                </div>
                <div className={`${themeClasses.subtitleText} text-xs`}>
                  {new Date(event.created_date).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showNewKeyForm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className={`${themeClasses.modalBg} rounded-lg shadow-xl p-6 w-full max-w-md border ${themeClasses.modalBorder}`}>
            <h3 className={`text-lg font-semibold ${themeClasses.titleText} mb-4`}>Create New API Key</h3>
            
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                createApiKey(new FormData(e.target));
              }}
              className="space-y-4"
            >
              <div>
                <label className={`block ${themeClasses.subtitleText} mb-2`}>Key Name</label>
                <input 
                  name="key_name" 
                  placeholder="e.g., Zapier Integration" 
                  className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} ${themeClasses.inputText} rounded-md p-3`}
                  required 
                />
              </div>

              <div>
                <label className={`block ${themeClasses.subtitleText} mb-2`}>Permissions</label>
                <div className="space-y-2">
                  {['read', 'write', 'delete', 'webhooks', 'files'].map((perm) => (
                    <label key={perm} className="flex items-center space-x-2">
                      <input type="checkbox" name="permissions" value={perm} className="rounded" />
                      <span className={`${themeClasses.subtitleText} capitalize`}>{perm}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className={`block ${themeClasses.subtitleText} mb-2`}>Webhook URL (Optional)</label>
                <input 
                  name="webhook_url" 
                  type="url"
                  placeholder="https://hooks.zapier.com/hooks/catch/..." 
                  className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} ${themeClasses.inputText} rounded-md p-3`}
                />
              </div>

              <div>
                <label className={`block ${themeClasses.subtitleText} mb-2`}>Rate Limit (per hour)</label>
                <input 
                  name="rate_limit" 
                  type="number" 
                  defaultValue="1000"
                  className={`w-full ${themeClasses.inputBg} border ${themeClasses.inputBorder} ${themeClasses.inputText} rounded-md p-3`}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowNewKeyForm(false)}
                  className={`${themeClasses.buttonBg} ${themeClasses.buttonHover} ${themeClasses.buttonText} border ${themeClasses.buttonBorder} rounded-md px-4 py-2`}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2"
                >
                  Create Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}