import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AddSalePopup from '../components/addSalePopup';
import DynamicTable from '../components/dynamicTable';
import { Column } from 'react-table';
import Modal from 'react-modal';
import { Dialog } from '@headlessui/react';
import withAuth from '../components/withAuth';

interface Sale {
  id: string;
  article: string;
  comment: string;
  completed_payment: boolean;
  date: string;
  payment_method: string;
  pick_up: boolean;
  price: string;
  volunteer_id: string;
  artist_id: string;
}

interface Product {
  id: string;
  name: string;
  price: string;
  stock: number;
}

const SalesPage: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isAddSalePopupOpen, setAddSalePopupOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [volunteers, setVolunteers] = useState<{ [key: string]: any }>({});
  const [sortOption, setSortOption] = useState<string>('highestPrice');
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const response = await axios.get('/api/sales');
        setSales(response.data);
      } catch (error) {
        console.error('Error fetching sales:', error);
      }
    };

    const fetchVolunteers = async () => {
      try {
        const response = await axios.get('/api/volunteers');
        const volunteerMap = response.data.reduce((acc: { [key: string]: string }, vol: { id: string, name: string }) => {
          acc[vol.id] = vol.name;
          return acc;
        }, {});
        setVolunteers(volunteerMap);
      } catch (error) {
        console.error('Error fetching volunteers:', error);
      }
    };

    const fetchProducts = async () => {
      try {
        const response = await axios.get('https://teststage-26956-default-rtdb.firebaseio.com/Products.json');
        const productsData = response.data ? Object.keys(response.data).map(id => ({
          id,
          name: response.data[id].name,
          price: response.data[id].price,
          stock: response.data[id].stock || 0
        })) : [];
        
        setProducts(productsData);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchSales();
    fetchVolunteers();
    fetchProducts();
  }, []);

  const handleAddSale = async (sale: Omit<Sale, 'id' | 'date'>) => {
    if (!sale.article) {
      alert('Veuillez sélectionner un produit !');
      return;
    }

    const postData = {
      ...sale,
      date: new Date().toISOString(),
    };

    try {
      const response = await axios.post('/api/sales', postData);
      setSales([...sales, { ...postData, id: response.data.id }]);
      
      const product = products.find(p => p.name === sale.article);
      if (product) {
        await axios.post('/api/products/updateStock', {
          productId: product.id,
          newStock: product.stock - 1
        });
      }

      setAddSalePopupOpen(false);
    } catch (error) {
      console.error('Error adding sale:', error);
    }
  };

  return (
    <div className="flex flex-col items-center pt-20 px-4 py-6">
      <div className='w-full max-w-3xl'>
        <DynamicTable
          columns={[]}
          data={sales}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          addButtonText="Add a Sale"
          onAdd={() => setAddSalePopupOpen(true)}
        />
      </div>
      <AddSalePopup
        isOpen={isAddSalePopupOpen}
        onClose={() => setAddSalePopupOpen(false)}
        onAddSale={handleAddSale}
        products={products}
      />
    </div>
  );
};

export default withAuth(SalesPage);
