import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { Edit2, Phone, Calendar, Brain, Save, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ProfileData {
  name: string;
  age: number;
  diagnosis_age: number;
  emergency_contacts: string[];
  memory_wall: string[];
}

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    age: 0,
    diagnosis_age: 0,
    emergency_contacts: [],
    memory_wall: []
  });
  const [newImage, setNewImage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (error) {
        toast.error('Error loading profile');
        return;
      }
      if (data) setProfile(data);
    }
  };

  const handleSave = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .upsert({
        user_id: user.id,
        ...profile
      });

    if (error) {
      toast.error('Error saving profile');
      return;
    }

    setIsEditing(false);
    toast.success('Profile updated successfully');
  };

  const addMemory = () => {
    if (newImage && newImage.startsWith('https://')) {
      setProfile(prev => ({
        ...prev,
        memory_wall: [...prev.memory_wall, newImage]
      }));
      setNewImage('');
    } else {
      toast.error('Please enter a valid image URL');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Profile</h1>
            <div className="flex gap-2">
              <button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                {isEditing ? <Save size={20} /> : <Edit2 size={20} />}
                {isEditing ? 'Save' : 'Edit'}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  disabled={!isEditing}
                  className="w-full p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Calendar size={16} className="inline mr-1" />
                  Age
                </label>
                <input
                  type="number"
                  value={profile.age}
                  onChange={(e) => setProfile({...profile, age: parseInt(e.target.value)})}
                  disabled={!isEditing}
                  className="w-full p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Brain size={16} className="inline mr-1" />
                  Age at Diagnosis
                </label>
                <input
                  type="number"
                  value={profile.diagnosis_age}
                  onChange={(e) => setProfile({...profile, diagnosis_age: parseInt(e.target.value)})}
                  disabled={!isEditing}
                  className="w-full p-2 border rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Phone size={16} className="inline mr-1" />
                Emergency Contacts
              </label>
              {profile.emergency_contacts.map((contact, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => {
                      const newContacts = [...profile.emergency_contacts];
                      newContacts[index] = e.target.value;
                      setProfile({...profile, emergency_contacts: newContacts});
                    }}
                    disabled={!isEditing}
                    className="w-full p-2 border rounded-lg"
                  />
                  {isEditing && (
                    <button
                      onClick={() => {
                        const newContacts = profile.emergency_contacts.filter((_, i) => i !== index);
                        setProfile({...profile, emergency_contacts: newContacts});
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {isEditing && (
                <button
                  onClick={() => setProfile({
                    ...profile,
                    emergency_contacts: [...profile.emergency_contacts, '']
                  })}
                  className="text-purple-600 hover:text-purple-700"
                >
                  + Add Contact
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Memory Wall</h2>
          {isEditing && (
            <div className="mb-4 flex gap-2">
              <input
                type="text"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="Enter image URL"
                className="flex-1 p-2 border rounded-lg"
              />
              <button
                onClick={addMemory}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                Add Memory
              </button>
            </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {profile.memory_wall.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={image}
                  alt={`Memory ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
                {isEditing && (
                  <button
                    onClick={() => {
                      const newWall = profile.memory_wall.filter((_, i) => i !== index);
                      setProfile({...profile, memory_wall: newWall});
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-700"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}