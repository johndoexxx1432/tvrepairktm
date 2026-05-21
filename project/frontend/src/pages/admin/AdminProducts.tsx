import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAdmin } from "@/contexts/AdminContext";
import { Product } from "../../types";
import AdminProductFormModal from "./components/AdminProductFormModal";
import { useSearchParams } from "react-router-dom";

const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";

const AdminProducts: React.FC = () => {
  const { products, deleteProductAsAdmin } = useAdmin();
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    const modal = searchParams.get("modal");
    const id = searchParams.get("id");
    if (modal === "add") {
      setEditingProduct(null);
      setIsModalOpen(true);
    } else if (modal === "edit" && id) {
      const product = products.find((item) => item.id === id) || null;
      setEditingProduct(product);
      setIsModalOpen(Boolean(product));
    } else {
      setEditingProduct(null);
      setIsModalOpen(false);
    }
  }, [searchParams, products]);

  const openModal = (product?: Product) => {
    const params = new URLSearchParams(searchParams);
    params.set("modal", product ? "edit" : "add");
    if (product) params.set("id", product.id);
    else params.delete("id");
    setSearchParams(params);
  };
  
  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("modal");
    params.delete("id");
    setSearchParams(params);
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
      <div className="space-y-3 max-h-[calc(100vh-var(--navbar-height,112px)-18rem)] overflow-y-auto">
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
