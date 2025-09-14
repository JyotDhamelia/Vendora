import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import formatCurrency from '../utils/formatCurrency';

const VendorOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchVendorOrders = async () => {
      try {
        // TODO: Replace with actual API call
        // const response = await fetch('/api/vendor/orders');
        // const data = await response.json();
        // setOrders(data);
        
        // Mock data for now
        setTimeout(() => {
          setOrders([
            {
              id: 'v1',
              orderNumber: 'VORD-1001',
              customer: 'John Doe',
              date: new Date('2023-06-18'),
              status: 'Processing',
              total: 249.97,
              items: [
                { id: 'v101', name: 'Wireless Earbuds', price: 79.99, quantity: 2, status: 'Shipped' },
                { id: 'v102', name: 'Phone Case', price: 19.99, quantity: 1, status: 'Processing' }
              ]
            },
            {
              id: 'v2',
              orderNumber: 'VORD-1002',
              customer: 'Jane Smith',
              date: new Date('2023-06-17'),
              status: 'Shipped',
              total: 349.95,
              items: [
                { id: 'v201', name: 'Smart Watch', price: 199.99, quantity: 1, status: 'Delivered' },
                { id: 'v202', name: 'Screen Protector', price: 9.99, quantity: 1, status: 'Delivered' }
              ]
            },
            {
              id: 'v3',
              orderNumber: 'VORD-1003',
              customer: 'Alex Johnson',
              date: new Date('2023-06-16'),
              status: 'Delivered',
              total: 129.99,
              items: [
                { id: 'v301', name: 'Bluetooth Speaker', price: 129.99, quantity: 1, status: 'Delivered' }
              ]
            }
          ]);
          setLoading(false);
        }, 500);
      } catch (err) {
        setError('Failed to load vendor orders. Please try again later.');
        console.error('Error fetching vendor orders:', err);
        setLoading(false);
      }
    };

    fetchVendorOrders();
  }, []);

  const filteredOrders = statusFilter === 'all' 
    ? orders 
    : orders.filter(order => order.status.toLowerCase() === statusFilter.toLowerCase());

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      // TODO: Implement actual API call to update order status
      // await fetch(`/api/vendor/orders/${orderId}/status`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ status: newStatus })
      // });
      
      // Update local state
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (err) {
      console.error('Error updating order status:', err);
      // Show error message to user
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Vendor Orders</h1>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Vendor Orders</h1>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h1 className="text-2xl font-bold">Vendor Orders</h1>
        <div className="mt-2 md:mt-0">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full md:w-48 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="all">All Orders</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-8 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No orders</h3>
            <p className="mt-1 text-sm text-gray-500">
              {statusFilter === 'all' 
                ? 'You have no orders yet.' 
                : `No orders with status "${statusFilter}" found.`}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredOrders.map((order) => (
              <li key={order.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center">
                      <p className="text-sm font-medium text-blue-600 truncate">
                        {order.orderNumber}
                      </p>
                      <p className="ml-4 text-sm text-gray-500 truncate">
                        Customer: {order.customer}
                      </p>
                    </div>
                    <div className="mt-1 flex items-center text-sm text-gray-500">
                      <p>
                        {new Date(order.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                      <span className="mx-2">•</span>
                      <p>{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                      <span className="mx-2">•</span>
                      <p className="font-medium">{formatCurrency(order.total)}</p>
                    </div>
                  </div>
                  <div className="ml-4 flex-shrink-0 flex flex-col items-end">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status)}`}>
                      {order.status}
                    </span>
                    <div className="mt-2 flex space-x-2">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="text-xs rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <Link
                        to={`/vendor/orders/${order.id}`}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
                
                <div className="mt-2">
                  <h4 className="text-xs font-medium text-gray-500">ITEMS:</h4>
                  <ul className="mt-1 space-y-1">
                    {order.items.map((item, index) => (
                      <li key={index} className="flex justify-between text-sm">
                        <span className="text-gray-700">
                          {item.quantity} × {item.name}
                        </span>
                        <span className="text-gray-900 font-medium">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default VendorOrders;
