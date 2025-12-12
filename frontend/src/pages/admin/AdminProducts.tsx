import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAdmin } from '../../contexts/AdminContext';
import { Product } from '../../types';
import AdminProductFormModal from './components/AdminProductFormModal';

const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";

const AdminProducts: React.FC = () => {
  const { products, deleteProductAsAdmin } = useAdmin();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const openModal = (product?: Product) => {
    setEditingProduct(product || null);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setEditingProduct(null);
    setIsModalOpen(false);
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProductAsAdmin(id);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Manage Products</h2>
        <button onClick={() => openModal()} className={buttonStyle}>Add Product</button>
      </div>
      <div className="space-y-3 max-h-[70vh] overflow-y-auto">
        {products.map(p => (
          <div key={p.id} className="p-3 border rounded-md flex justify-between items-center">
            <div>
              <p className="font-medium">{p.name} - Rs. {p.price}</p>
              <p className={`text-xs ${p.isPublished ? 'text-green-600' : 'text-red-600'}`}>{p.isPublished ? 'Published' : 'Draft'}</p>
            </div>
            <div className="space-x-2">
              <button onClick={() => openModal(p)} className="text-xs bg-yellow-500 text-white py-1 px-2 rounded">Edit</button>
              <button onClick={() => handleDelete(p.id)} className="text-xs bg-red-500 text-white py-1 px-2 rounded">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <AdminProductFormModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        editingProduct={editingProduct}
        onSubmitSuccess={closeModal}
      />
    </div>
  );
};

export default AdminProducts;
