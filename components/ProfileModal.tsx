
import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { UserProfile } from '../types';

interface ProfileModalProps {
    onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
    const { state, dispatch } = useChat();
    const [profile, setProfile] = useState<UserProfile>(state.userProfile);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSave = () => {
        dispatch({ type: 'UPDATE_PROFILE', payload: profile });
        onClose();
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target && typeof event.target.result === 'string') {
                    setProfile({ ...profile, avatar: event.target.result });
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Edit Profile</h2>
                
                <div className="flex flex-col items-center mb-6">
                    <img src={profile.avatar} alt="Avatar" className="w-24 h-24 rounded-full object-cover mb-4" />
                    <input type="file" accept="image/png, image/jpeg, image/gif, image/webp, image/*" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="text-sm text-blue-500 hover:underline">Change Photo</button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                        <input
                            type="text"
                            value={profile.name}
                            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                        <input
                            type="text"
                            value={profile.status}
                            onChange={(e) => setProfile({ ...profile, status: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Save</button>
                </div>
            </div>
        </div>
    );
};

export default ProfileModal;