import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import formatCurrency from '../utils/formatCurrency';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // TODO: Replace with actual API call
        // const response = await fetch('/api/orders');
        // const data = await response.json();
        // setOrders(data);
        
        // Mock data for now
        setTimeout(() => {
          setOrders([
            {
              id: '1',
              orderNumber: 'ORD-12345',
              date: new Date('2023-06-15'),
              status: 'Delivered',
              total: 149.99,
              items: [
                { id: '101', name: 'Wireless Headphones', price: 99.99, quantity: 1, image: '/images/headphones.jpg' },
                { id: '102', name: 'USB-C Cable', price: 25.00, quantity: 2, image: '/images/usb-cable.jpg' }
              ]
            },
            {
              id: '2',
              orderNumber: 'ORD-12344',
              date: new Date('2023-06-10'),
              status: 'Shipped',
              total: 79.98,
              items: [
                { id: '201', name: 'Smart Watch', price: 79.98, quantity: 1, image: '/images/smart-watch.jpg' }
              ]
            }
          ]);
          setLoading(false);
        }, 500);
      } catch (err) {
        setError('Failed to load orders. Please try again later.');
        console.error('Error fetching orders:', err);
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">My Orders</h1>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">My Orders</h1>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>
      
      {orders.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-600 mb-2">No orders found</h2>
          <p className="text-gray-500 mb-6">You haven't placed any orders yet.</p>
          <Link 
            to="/" 
            className="inline-block bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md transition duration-200"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <span className="text-sm text-gray-500">Order #</span>
                  <span className="font-medium ml-1">{order.orderNumber}</span>
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(order.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
              
              <div className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="font-medium">Status: <span className="text-green-600">{order.status}</span></div>
                    <div className="text-sm text-gray-500">Total: {formatCurrency(order.total)}</div>
                  </div>
                  <Link 
                    to={`/order/${order.id}`}
                    className="text-blue-500 hover:text-blue-700 text-sm font-medium"
                  >
                    View Details
                  </Link>
                </div>
                
                <div className="flex -space-x-2">
                  {order.items.slice(0, 4).map((item, index) => (
                    <div key={index} className="w-12 h-12 bg-white border border-gray-200 rounded-md overflow-hidden">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/images/placeholder-product.jpg';
                        }}
                      />
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="w-12 h-12 bg-gray-100 border border-gray-200 rounded-md flex items-center justify-center text-xs text-gray-500">
                      +{order.items.length - 4} more
                    </div>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 text-right">
                <Link 
                  to={`/order/${order.id}`}
                  className="text-sm font-medium text-blue-500 hover:text-blue-700"
                >
                  View Order Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
