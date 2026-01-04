
import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Group } from '../types';

interface EditGroupModalProps {
    group: Group;
    onClose: () => void;
}

const EditGroupModal: React.FC<EditGroupModalProps> = ({ group, onClose }) => {
    const { state, dispatch } = useChat();
    const [name, setName] = useState(group.name);
    const [avatar, setAvatar] = useState(group.avatar);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const members = state.contacts.filter(c => group.members.includes(c.id));

    const handleSave = () => {
        const updatedGroup: Group = {
            ...group,
            name,
            avatar,
        };
        dispatch({ type: 'EDIT_GROUP', payload: updatedGroup });
        onClose();
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target && typeof event.target.result === 'string') {
                    setAvatar(event.target.result);
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 flex flex-col">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Group Info</h2>
                
                <div className="flex flex-col items-center mb-4">
                    <img src={avatar} alt="Group Avatar" className="w-24 h-24 rounded-full object-cover mb-2" />
                    <input type="file" accept="image/png, image/jpeg, image/gif, image/webp, image/*" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="text-sm text-blue-500 hover:underline">Change Group Photo</button>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Group Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">{members.length} Members</h3>
                <div className="space-y-2 overflow-y-auto max-h-48 border-t border-b border-gray-200 dark:border-gray-700 py-2">
                    {members.map(member => (
                        <div key={member.id} className="flex items-center p-2 rounded-md">
                            <img src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full object-cover" />
                            <span className="ml-3 text-gray-800 dark:text-gray-200">{member.name}</span>
                        </div>
                    ))}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Save Changes</button>
                </div>
            </div>
        </div>
    );
};

export default EditGroupModal;