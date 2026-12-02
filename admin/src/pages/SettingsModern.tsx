/**
 * Modern Settings Page with Dynamic Tabs Based on Groups
 */

import * as React from "react"
import { toast } from "sonner"
import { Save, RefreshCw, Settings as SettingsIcon, MessageSquare, Plus, X, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select } from "@/components/ui/select"
import { useGetSettingsQuery, useUpdateSettingsMutation, useGetSmsSettingsQuery, useUpdateSmsSettingsMutation, useDeleteSettingsGroupMutation, useDeleteSettingMutation } from "@/api/apiSlice"

interface SettingField {
  key: string
  value: string
  type: 'text' | 'boolean' | 'json' | 'image'
}

interface Setting {
  id: number
  group: string
  key: string
  value: string
  type: 'text' | 'json' | 'boolean' | 'image'
  created_at: string
  updated_at: string
}

export function SettingsModern() {
  const { data, isLoading, refetch } = useGetSettingsQuery(undefined)
  const [updateSettings] = useUpdateSettingsMutation()
  const [deleteSettingsGroup] = useDeleteSettingsGroupMutation()
  const [deleteSetting] = useDeleteSettingMutation()
  const { data: smsSettingsData, refetch: refetchSmsSettings } = useGetSmsSettingsQuery(undefined)
  const [updateSmsSettings] = useUpdateSmsSettingsMutation()
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState('general')
  
  // Add Group Modal State
  const [isAddGroupModalOpen, setIsAddGroupModalOpen] = React.useState(false)
  const [newGroupName, setNewGroupName] = React.useState('')
  const [newGroupFields, setNewGroupFields] = React.useState<SettingField[]>([
    { key: '', value: '', type: 'text' }
  ])
  
  // Add Setting to Existing Group Modal State
  const [isAddSettingModalOpen, setIsAddSettingModalOpen] = React.useState(false)
  const [targetGroup, setTargetGroup] = React.useState('')
  const [newSetting, setNewSetting] = React.useState<SettingField>({
    key: '',
    value: '',
    type: 'text'
  })

  // Parse settings from API response
  // API returns data already grouped: { general: [...], contact: [...], ... }
  const groupedSettings = React.useMemo(() => {
    if (!data?.data) {
      console.log('No data from API')
      return {}
    }
    
    console.log('Raw data from API:', data)
    
    const apiData = data.data
    const groups: Record<string, Setting[]> = {}
    
    // API returns grouped object: { general: [...], contact: [...], ... }
    if (typeof apiData === 'object' && !Array.isArray(apiData)) {
      Object.keys(apiData).forEach(groupName => {
        // Skip 'sms' group as it's handled separately
        if (groupName === 'sms') {
          console.log('Skipping SMS group')
          return
        }
        
        const groupSettings = apiData[groupName]
        
        // Ensure group data is an array
        if (Array.isArray(groupSettings)) {
          groups[groupName] = groupSettings
        } else {
          console.warn(`Group ${groupName} is not an array:`, groupSettings)
        }
      })
    }
    // Fallback: if API returns flat array, group it manually
    else if (Array.isArray(apiData)) {
      console.log('API returned flat array, grouping manually')
      apiData.forEach((setting: Setting) => {
        if (setting.group === 'sms') return
        if (!setting.group) return
        
        if (!groups[setting.group]) {
          groups[setting.group] = []
        }
        groups[setting.group].push(setting)
      })
    }
    
    console.log('Grouped settings:', groups)
    return groups
  }, [data])

  // State for each group's settings
  const [groupValues, setGroupValues] = React.useState<Record<string, Record<string, any>>>({})

  // Initialize group values from fetched settings
  React.useEffect(() => {
    const initialValues: Record<string, Record<string, any>> = {}
    
    Object.keys(groupedSettings).forEach(group => {
      initialValues[group] = {}
      
      const groupSettings = groupedSettings[group]
      if (!Array.isArray(groupSettings)) {
        console.warn(`Group ${group} settings is not an array:`, groupSettings)
        return
      }
      
      groupSettings.forEach(setting => {
        if (!setting || !setting.key) {
          console.warn('Invalid setting in group:', group, setting)
          return
        }
        
        // Parse value based on type
        if (setting.type === 'boolean') {
          initialValues[group][setting.key] = setting.value === '1' || setting.value === 'true' || (setting.value as any) === true
        } else if (setting.type === 'json') {
          try {
            initialValues[group][setting.key] = JSON.parse(setting.value || '{}')
          } catch {
            initialValues[group][setting.key] = {}
          }
        } else {
          initialValues[group][setting.key] = setting.value || ''
        }
      })
    })
    
    console.log('Initialized group values:', initialValues)
    setGroupValues(initialValues)
  }, [groupedSettings])

  // SMS Settings State (keep existing)
  const [smsSettings, setSmsSettings] = React.useState({
    api_url: '',
    api_key: '',
    provider_name: 'SMS Ethiopia',
    notes: '',
  })

  // Load SMS settings when data is fetched
  React.useEffect(() => {
    if (smsSettingsData?.data) {
      setSmsSettings({
        api_url: smsSettingsData.data.api_url || '',
        api_key: smsSettingsData.data.api_key || '',
        provider_name: smsSettingsData.data.provider_name || 'SMS Ethiopia',
        notes: smsSettingsData.data.notes || '',
      })
    }
  }, [smsSettingsData])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      await refetchSmsSettings()
      toast.success("Settings refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh settings")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  // Handle value change for a specific group and key
  const handleValueChange = (group: string, key: string, value: any) => {
    setGroupValues(prev => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: value
      }
    }))
  }

  // Save settings for a specific group
  const handleSaveGroup = async (group: string) => {
    setIsSaving(true)
    try {
      const groupSettings = groupedSettings[group]
      const settingsToUpdate = groupSettings.map(setting => ({
        group: setting.group,
        key: setting.key,
        value: setting.type === 'boolean' 
          ? (groupValues[group]?.[setting.key] ? '1' : '0')
          : setting.type === 'json'
            ? JSON.stringify(groupValues[group]?.[setting.key] || {})
            : String(groupValues[group]?.[setting.key] || ''),
        type: setting.type
      }))
      
      await updateSettings({ settings: settingsToUpdate }).unwrap()
      toast.success(`${formatGroupName(group)} settings saved successfully`)
      refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveSms = async () => {
    setIsSaving(true)
    try {
      await updateSmsSettings(smsSettings).unwrap()
      toast.success("SMS settings saved successfully")
      refetchSmsSettings()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save SMS settings")
    } finally {
      setIsSaving(false)
    }
  }

  // Add Group Modal Handlers
  const handleAddField = () => {
    setNewGroupFields([...newGroupFields, { key: '', value: '', type: 'text' }])
  }

  const handleRemoveField = (index: number) => {
    if (newGroupFields.length === 1) {
      toast.error("At least one field is required")
      return
    }
    setNewGroupFields(newGroupFields.filter((_, i) => i !== index))
  }

  const handleFieldChange = (index: number, field: keyof SettingField, value: any) => {
    const updatedFields = [...newGroupFields]
    updatedFields[index][field] = value
    setNewGroupFields(updatedFields)
  }

  const handleSaveNewGroup = async () => {
    // Validation
    if (!newGroupName.trim()) {
      toast.error("Group name is required")
      return
    }

    // Check if group already exists
    if (groupedSettings[newGroupName.toLowerCase().replace(/\s+/g, '_')]) {
      toast.error("Group already exists")
      return
    }

    // Validate fields
    const emptyFields = newGroupFields.filter(f => !f.key.trim())
    if (emptyFields.length > 0) {
      toast.error("All setting keys must have a value")
      return
    }

    setIsSaving(true)
    try {
      const groupSlug = newGroupName.toLowerCase().replace(/\s+/g, '_')
      
      const settingsToCreate = newGroupFields.map(field => ({
        group: groupSlug,
        key: field.key.toLowerCase().replace(/\s+/g, '_'),
        value: field.value,
        type: field.type
      }))

      await updateSettings({ settings: settingsToCreate }).unwrap()
      toast.success(`${formatGroupName(groupSlug)} group created successfully`)
      
      // Reset form and close modal
      setNewGroupName('')
      setNewGroupFields([{ key: '', value: '', type: 'text' }])
      setIsAddGroupModalOpen(false)
      
      // Refresh and switch to new tab
      await refetch()
      setActiveTab(groupSlug)
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to create group")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelAddGroup = () => {
    setNewGroupName('')
    setNewGroupFields([{ key: '', value: '', type: 'text' }])
    setIsAddGroupModalOpen(false)
  }

  // Add Setting to Existing Group Handlers
  const handleOpenAddSetting = (group: string) => {
    setTargetGroup(group)
    setNewSetting({ key: '', value: '', type: 'text' })
    setIsAddSettingModalOpen(true)
  }

  const handleSaveNewSetting = async () => {
    // Validation
    if (!newSetting.key.trim()) {
      toast.error("Setting key is required")
      return
    }

    // Check if key already exists in this group
    const existingKeys = groupedSettings[targetGroup]?.map(s => s.key) || []
    const formattedKey = newSetting.key.toLowerCase().replace(/\s+/g, '_')
    if (existingKeys.includes(formattedKey)) {
      toast.error("Setting key already exists in this group")
      return
    }

    setIsSaving(true)
    try {
      const settingToCreate = [{
        group: targetGroup,
        key: formattedKey,
        value: newSetting.value,
        type: newSetting.type
      }]

      await updateSettings({ settings: settingToCreate }).unwrap()
      toast.success(`Setting added to ${formatGroupName(targetGroup)} group`)
      
      // Reset and close
      setNewSetting({ key: '', value: '', type: 'text' })
      setIsAddSettingModalOpen(false)
      
      // Refresh
      await refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to add setting")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelAddSetting = () => {
    setNewSetting({ key: '', value: '', type: 'text' })
    setIsAddSettingModalOpen(false)
  }

  // Delete Group Handler
  const handleDeleteGroup = async (group: string) => {
    if (!confirm(`Are you sure you want to delete the "${formatGroupName(group)}" group? This will remove all settings in this group and cannot be undone.`)) {
      return
    }

    setIsSaving(true)
    try {
      await deleteSettingsGroup(group).unwrap()
      toast.success(`${formatGroupName(group)} group deleted successfully`)
      
      // Switch to first available tab or general
      const remainingGroups = Object.keys(groupedSettings).filter(g => g !== group)
      if (remainingGroups.length > 0) {
        setActiveTab(remainingGroups[0])
      } else {
        setActiveTab('sms')
      }
      
      // Refresh
      await refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete group")
    } finally {
      setIsSaving(false)
    }
  }

  // Delete Individual Setting Handler
  const handleDeleteSetting = async (group: string, key: string) => {
    if (!confirm(`Are you sure you want to delete the "${formatKeyName(key)}" setting?`)) {
      return
    }

    try {
      await deleteSetting({ group, key }).unwrap()
      toast.success(`Setting deleted successfully`)
      
      // Refresh
      await refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete setting")
    }
  }

  // Format group name for display (e.g., 'general' => 'General', 'site_info' => 'Site Info')
  const formatGroupName = (group: string): string => {
    if (!group || typeof group !== 'string') return 'Settings'
    
    return group
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  // Format key name for display (e.g., 'site_name' => 'Site Name', 'api_url' => 'API URL')
  const formatKeyName = (key: string): string => {
    if (!key || typeof key !== 'string') return 'Setting'
    
    return key
      .split('_')
      .map(word => word.toUpperCase())
      .join(' ')
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="relative">
          <img
            src="/logo.png"
            alt="Loading"
            className="w-16 h-16 object-contain animate-spin"
            style={{ animationDuration: '2s' }}
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              img.style.display = 'none';
              const fallback = img.nextElementSibling;
              if (fallback) (fallback as HTMLElement).classList.remove('hidden');
            }}
          />
          {/* Fallback spinner if logo fails to load */}
          <div className="w-16 h-16 border-4 border-gold/30 border-t-gold rounded-full animate-spin hidden"></div>
        </div>
        <p className="text-gray-400 animate-pulse">Loading settings...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2 sm:gap-3">
            <SettingsIcon className="h-6 w-6 sm:h-8 sm:w-8 text-gold" />
            Settings
          </h1>
          <p className="text-sm sm:text-base text-gray-400 mt-1">
            Configure your application settings
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            variant="outline"
            size="sm"
            className="flex-1 sm:flex-none"
          >
            <RefreshCw className={`h-4 w-4 sm:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          
          <Button
            onClick={() => setIsAddGroupModalOpen(true)}
            variant="transparent"
            size="sm"
            className="flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Group</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Settings Card with Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Application Settings</CardTitle>
          <CardDescription>
            Manage your application configuration and preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(groupedSettings).length === 0 && !smsSettingsData ? (
            <div className="text-center py-12">
              <p className="text-gray-400 mb-4">No settings found. Please seed the database.</p>
              <Button onClick={handleRefresh} variant="outline">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh Settings
              </Button>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full justify-start gap-1 flex-nowrap">
                {Object.keys(groupedSettings).sort().map(group => (
                  <TabsTrigger key={group} value={group}>
                    {formatGroupName(group)}
                  </TabsTrigger>
                ))}
                <TabsTrigger value="sms">
                  <MessageSquare className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span>SMS</span>
                </TabsTrigger>
              </TabsList>

            {/* Dynamic Tabs for each group */}
            {Object.keys(groupedSettings).sort().map(group => (
              <TabsContent key={group} value={group} className="space-y-6 py-6">
                <div className="space-y-6">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-700">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <SettingsIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gold flex-shrink-0" />
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-white">{formatGroupName(group)} Settings</h2>
                        <p className="text-xs sm:text-sm text-gray-400">
                          Configure {formatGroupName(group).toLowerCase()} related settings
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                      <Button
                        onClick={() => handleOpenAddSetting(group)}
                        variant="outline"
                        size="sm"
                        className="gap-2 w-full sm:w-auto justify-center"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Setting</span>
                      </Button>
                      <Button
                        onClick={() => handleDeleteGroup(group)}
                        variant="outline"
                        size="sm"
                        className="gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 w-full sm:w-auto justify-center"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete Group</span>
                      </Button>
                    </div>
                  </div>

                  {/* Settings Form */}
                  <div className="space-y-4">
                    {(!groupedSettings[group] || groupedSettings[group].length === 0) ? (
                      <div className="text-center py-8 text-gray-400">
                        <p>No settings found in this group</p>
                      </div>
                    ) : (
                      groupedSettings[group].filter(setting => setting && setting.key).map(setting => (
                      <div key={setting.id || setting.key} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor={`${group}-${setting.key}`} className="text-foreground">
                            {formatKeyName(setting.key)}
                          </Label>
                          <Button
                            onClick={() => handleDeleteSetting(group, setting.key)}
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        {setting.type === 'boolean' ? (
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id={`${group}-${setting.key}`}
                              checked={groupValues[group]?.[setting.key] || false}
                              onCheckedChange={(checked) => handleValueChange(group, setting.key, checked)}
                            />
                            <label
                              htmlFor={`${group}-${setting.key}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                            >
                              Enable {formatKeyName(setting.key)}
                            </label>
                          </div>
                        ) : setting.type === 'text' && setting.key.includes('description') || setting.key.includes('content') ? (
                          <Textarea
                            id={`${group}-${setting.key}`}
                            value={groupValues[group]?.[setting.key] || ''}
                            onChange={(e) => handleValueChange(group, setting.key, e.target.value)}
                            placeholder={`Enter ${formatKeyName(setting.key).toLowerCase()}...`}
                            rows={4}
                          />
                        ) : (
                          <Input
                            id={`${group}-${setting.key}`}
                            type={setting.key.includes('email') ? 'email' : setting.key.includes('password') ? 'password' : 'text'}
                            value={groupValues[group]?.[setting.key] || ''}
                            onChange={(e) => handleValueChange(group, setting.key, e.target.value)}
                            placeholder={`Enter ${formatKeyName(setting.key).toLowerCase()}...`}
                          />
                        )}
                      </div>
                      ))
                    )}
                  </div>

                  {/* Save Button */}
                  <div className="flex justify-center sm:justify-end pt-4 border-t border-gray-700">
                    <Button 
                      onClick={() => handleSaveGroup(group)} 
                      disabled={isSaving}
                      variant="transparent"
                      className="w-full sm:w-auto"
                    >
                      {isSaving ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Saving...</span>
                        </div>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          <span>Save {formatGroupName(group)}</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </TabsContent>
            ))}

            {/* SMS Tab (Keep existing functionality) */}
            <TabsContent value="sms" className="space-y-6 py-6">
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-2 sm:gap-3 pb-4 border-b border-gray-700">
                  <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-gold flex-shrink-0" />
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">SMS API Settings</h2>
                    <p className="text-xs sm:text-sm text-gray-400">
                      Configure your SMS API credentials to enable messaging features
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="api_url" className="text-foreground">API URL *</Label>
                    <Input
                      id="api_url"
                      value={smsSettings.api_url}
                      onChange={(e) => setSmsSettings({ ...smsSettings, api_url: e.target.value })}
                      placeholder="https://smsethiopia.et/api/sms/send"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="api_key" className="text-foreground">API Key *</Label>
                    <Input
                      id="api_key"
                      value={smsSettings.api_key}
                      onChange={(e) => setSmsSettings({ ...smsSettings, api_key: e.target.value })}
                      placeholder="QMHS480FIREDKBNR4EZ4QLROH6GHQENF"
                      type="password"
                      required
                    />
                    <p className="text-xs text-gray-500">
                      Your API key is encrypted and stored securely
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="provider_name" className="text-foreground">Provider Name</Label>
                    <Input
                      id="provider_name"
                      value={smsSettings.provider_name}
                      onChange={(e) => setSmsSettings({ ...smsSettings, provider_name: e.target.value })}
                      placeholder="SMS Ethiopia"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-foreground">Notes</Label>
                    <Textarea
                      id="notes"
                      value={smsSettings.notes}
                      onChange={(e) => setSmsSettings({ ...smsSettings, notes: e.target.value })}
                      placeholder="Optional notes about SMS configuration..."
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* Example Section */}
              <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-4">
                <h4 className="text-sm font-semibold text-yellow-200 mb-3">Example:</h4>
                <div className="bg-gray-900/50 rounded-md p-4 overflow-x-auto">
                  <pre className="text-xs text-gray-300 font-mono whitespace-pre">
{`curl ${smsSettings.api_url} \\
  -H "KEY: ${smsSettings.api_key}" \\
  -H "Content-Type: application/json" \\
  -d'{"text": "Hello World", "msisdn": "251912345678"}'`}
                  </pre>
                  <p className="text-xs text-yellow-200 mt-2">
                    📱 Phone format: 2519XXXXXXXX (without + sign, starting with 251)
                  </p>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-center sm:justify-end pt-4 border-t border-gray-700">
                <Button 
                  onClick={handleSaveSms} 
                  disabled={isSaving || !smsSettings.api_url || !smsSettings.api_key}
                  variant="transparent"
                  className="w-full sm:w-auto"
                >
                  {isSaving ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Saving...</span>
                    </div>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      <span>Save SMS Settings</span>
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Add Group Modal */}
      <Dialog open={isAddGroupModalOpen} onOpenChange={setIsAddGroupModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-gold" />
              Add New Settings Group
            </DialogTitle>
            <DialogDescription>
              Create a new settings group with custom fields
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Group Name */}
            <div className="space-y-2">
              <Label htmlFor="group-name">Group Name *</Label>
              <Input
                id="group-name"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="e.g., Payment, Email, Analytics"
                required
              />
              <p className="text-xs text-gray-400">
                Will be converted to: {newGroupName.toLowerCase().replace(/\s+/g, '_') || 'group_name'}
              </p>
            </div>

            {/* Dynamic Fields */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Settings Fields *</Label>
                <Button
                  onClick={handleAddField}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Field
                </Button>
              </div>

              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                {newGroupFields.map((field, index) => (
                  <div key={index} className="p-4 rounded-lg border border-gray-700 bg-gray-800/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gold">Field #{index + 1}</span>
                      {newGroupFields.length > 1 && (
                        <Button
                          onClick={() => handleRemoveField(index)}
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor={`field-key-${index}`}>Setting Key *</Label>
                        <Input
                          id={`field-key-${index}`}
                          value={field.key}
                          onChange={(e) => handleFieldChange(index, 'key', e.target.value)}
                          placeholder="e.g., api_key, enabled"
                          required
                        />
                        <p className="text-xs text-gray-500">
                          {field.key ? field.key.toLowerCase().replace(/\s+/g, '_') : 'field_key'}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`field-type-${index}`}>Type *</Label>
                        <select
                          id={`field-type-${index}`}
                          value={field.type}
                          onChange={(e) => handleFieldChange(index, 'type', e.target.value)}
                          className="flex h-10 w-full rounded-md border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold"
                          required
                        >
                          <option value="text">Text</option>
                          <option value="boolean">Boolean (Yes/No)</option>
                          <option value="json">JSON</option>
                          <option value="image">Image URL</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`field-value-${index}`}>Default Value</Label>
                      {field.type === 'boolean' ? (
                        <div className="flex items-center space-x-2 pt-2">
                          <Checkbox
                            id={`field-value-${index}`}
                            checked={field.value === '1' || field.value === 'true'}
                            onCheckedChange={(checked) => handleFieldChange(index, 'value', checked ? '1' : '0')}
                          />
                          <label htmlFor={`field-value-${index}`} className="text-sm cursor-pointer">
                            Enable by default
                          </label>
                        </div>
                      ) : (
                        <Input
                          id={`field-value-${index}`}
                          value={field.value}
                          onChange={(e) => handleFieldChange(index, 'value', e.target.value)}
                          placeholder="Enter default value (optional)"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Info Box */}
            <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-4">
              <p className="text-xs text-blue-200">
                💡 <strong>Tip:</strong> Settings will be saved to the database and a new tab will be created automatically.
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button onClick={handleCancelAddGroup} variant="outline">
              Cancel
            </Button>
            <Button 
              onClick={handleSaveNewGroup}
              disabled={isSaving || !newGroupName.trim() || newGroupFields.some(f => !f.key.trim())}
              variant="transparent"
            >
              {isSaving ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Creating...</span>
                </div>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Create Group
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Setting to Existing Group Modal */}
      <Dialog open={isAddSettingModalOpen} onOpenChange={setIsAddSettingModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-gold" />
              Add Setting to {formatGroupName(targetGroup)}
            </DialogTitle>
            <DialogDescription>
              Add a new setting field to the {formatGroupName(targetGroup)} group
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="setting-key">Setting Key *</Label>
              <Input
                id="setting-key"
                value={newSetting.key}
                onChange={(e) => setNewSetting({ ...newSetting, key: e.target.value })}
                placeholder="e.g., api_key, enabled, smtp_host"
                required
              />
              <p className="text-xs text-gray-400">
                Will be converted to: {newSetting.key ? newSetting.key.toLowerCase().replace(/\s+/g, '_') : 'setting_key'}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="setting-type">Type *</Label>
              <select
                id="setting-type"
                value={newSetting.type}
                onChange={(e) => setNewSetting({ ...newSetting, type: e.target.value as any })}
                className="flex h-10 w-full rounded-md border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-gold"
                required
              >
                <option value="text">Text</option>
                <option value="boolean">Boolean (Yes/No)</option>
                <option value="json">JSON</option>
                <option value="image">Image URL</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="setting-value">Default Value</Label>
              {newSetting.type === 'boolean' ? (
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="setting-value"
                    checked={newSetting.value === '1' || newSetting.value === 'true'}
                    onCheckedChange={(checked) => setNewSetting({ ...newSetting, value: checked ? '1' : '0' })}
                  />
                  <label htmlFor="setting-value" className="text-sm cursor-pointer">
                    Enable by default
                  </label>
                </div>
              ) : (
                <Input
                  id="setting-value"
                  value={newSetting.value}
                  onChange={(e) => setNewSetting({ ...newSetting, value: e.target.value })}
                  placeholder="Enter default value (optional)"
                />
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button onClick={handleCancelAddSetting} variant="outline">
              Cancel
            </Button>
            <Button 
              onClick={handleSaveNewSetting}
              disabled={isSaving || !newSetting.key.trim()}
              variant="transparent"
            >
              {isSaving ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Adding...</span>
                </div>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Add Setting
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SettingsModern
