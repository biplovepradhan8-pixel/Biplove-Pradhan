import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { Contact } from '../types';

interface EditContactModalProps {
    contact: Contact;
    onClose: () => void;
}

const EditContactModal: React.FC<EditContactModalProps> = ({ contact, onClose }) => {
    const { dispatch } = useChat();
    const [name, setName] = useState(contact.name);
    const [phone, setPhone] = useState(contact.phone);

    const handleSave = () => {
        if (name.trim() && phone.trim()) {
            const updatedContact: Contact = {
                ...contact,
                name,
                phone,
            };
            dispatch({ type: 'EDIT_CONTACT', payload: updatedContact });
            onClose();
        }
    };

    const handleDelete = () => {
        if (window.confirm(`Are you sure you want to delete ${contact.name}? This will also delete your entire conversation history with them.`)) {
            dispatch({ type: 'DELETE_CONTACT', payload: contact.id });
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Edit Contact</h2>
                <div className="flex items-center mb-6">
                    <img src={contact.avatar} alt={contact.name} className="w-16 h-16 rounded-full object-cover" />
                    <div className="ml-4">
                        <p className="text-lg font-semibold">{contact.name}</p>
                        <p className="text-sm text-gray-500">{contact.phone}</p>
                    </div>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-between items-center">
                    <button 
                        onClick={handleDelete} 
                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-800"
                    >
                        Delete Contact
                    </button>
                    <div className="space-x-3">
                        <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditContactModal;