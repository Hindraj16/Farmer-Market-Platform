
// import { useState } from "react";
// import Header from "./Header";
// import { useNavigate, Link } from "react-router-dom";


// function FarmerDashboard() {
//   const navigate = useNavigate();

//   const addproduct = () => {
//     navigate("/addproductlist");
//   };
//   // Example products (in real case, fetch from backend)
//   const [products, setProducts] = useState([
//     {
//       id: 1,
//       name: "Fresh Tomatoes",
//       price: 120,
//       discountPrice: 100,
//       stock: 50,
//       image: "/images/products/tomatoes.jpg",
//     },
//     {
//       id: 2,
//       name: "Organic Potatoes",
//       price: 90,
//       discountPrice: 75,
//       stock: 80,
//       image: "/images/products/potatoes.jpg",
//     },
//   ]);

//   const [orders] = useState([
//     { id: 1, product: "Fresh Tomatoes", quantity: 5, status: "Pending" },
//     { id: 2, product: "Organic Potatoes", quantity: 3, status: "Confirmed" },
//   ]);

//   // Handle Delete Product
//   const deleteProduct = (id) => {
//     setProducts(products.filter((p) => p.id !== id));
//     alert("Product deleted successfully");
//   };

//   return (
//     <div>
//       <Header />
//       <div className="min-h-screen bg-gray-100 p-6">
//         <h1 className="text-3xl font-bold text-green-700 mb-6">
//           Farmer Dashboard
//         </h1>

//         {/* Products Section */}
//         <section className="mb-10">
//           <h2 className="text-2xl font-semibold mb-4">My Products</h2>
//           <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
//             {products.map((product) => (
//               <div
//                 key={product.id}
//                 className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition"
//               >
//                 <img
//                   src={product.image}
//                   alt={product.name}
//                   className="h-32 w-full object-cover rounded-lg mb-3"
//                 />
//                 <h3 className="font-bold text-lg">{product.name}</h3>
//                 <p className="text-green-700 font-semibold">
//                   ₹{product.discountPrice}{" "}
//                   <span className="text-gray-400 line-through ml-2">
//                     ₹{product.price}
//                   </span>
//                 </p>
//                 <p className="text-sm text-gray-600">Stock: {product.stock}</p>

//                 <div className="flex justify-between mt-3">
//                   <button href="" className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600">
//                     Edit
//                   </button>
//                   <button
//                     className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700"
//                     onClick={() => deleteProduct(product.id)}
//                   >
//                     Delete
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//           <button 
//             onClick={addproduct} 
//             className="mt-6 px-6 py-2 bg-green-700 text-white rounded-lg shadow hover:bg-green-800"
//           >
//             ➕ Add New Product
//           </button>
//         </section>

//         {/* Orders Section */}
//         <section>
//           <h2 className="text-2xl font-semibold mb-4">Recent Orders</h2>
//           <div className="bg-white rounded-lg shadow overflow-x-auto">
//             <table className="w-full text-left border-collapse">
//               <thead className="bg-green-600 text-white">
//                 <tr>
//                   <th className="py-3 px-4">Order ID</th>
//                   <th className="py-3 px-4">Product</th>
//                   <th className="py-3 px-4">Quantity</th>
//                   <th className="py-3 px-4">Status</th>
//                   <th className="py-3 px-4">Action</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {orders.map((order) => (
//                   <tr key={order.id} className="border-b">
//                     <td className="py-3 px-4">#{order.id}</td>
//                     <td className="py-3 px-4">{order.product}</td>
//                     <td className="py-3 px-4">{order.quantity}</td>
//                     <td className="py-3 px-4">{order.status}</td>
//                     <td className="py-3 px-4">
//                       <button className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
//                         Update
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </section>
//       </div>
//     </div>
//   );
// }

// export default FarmerDashboard;


import { useState } from "react";
import Header from "./Header";
import { useNavigate, Link } from "react-router-dom";

function FarmerDashboard() {
  const navigate = useNavigate();

  const addproduct = () => {
    navigate("/addproductlist");
  };

  const [products, setProducts] = useState([
    {
      id: 1,
      name: "Fresh Tomatoes",
      price: 120,
      discountPrice: 100,
      stock: 50,
      image: "/images/products/tomatoes.jpg",
    },
    {
      id: 2,
      name: "Organic Potatoes",
      price: 90,
      discountPrice: 75,
      stock: 80,
      image: "/images/products/potatoes.jpg",
    },
    {
      id: 3,
      name: "Sweet Corn",
      price: 60,
      discountPrice: 55,
      stock: 40,
      image: "/images/products/corn.jpg",
    },
  ]);

  const [orders, setOrders] = useState([
    { id: 1, product: "Fresh Tomatoes", quantity: 5, status: "Pending" },
    { id: 2, product: "Organic Potatoes", quantity: 3, status: "Confirmed" },
    { id: 3, product: "Sweet Corn", quantity: 10, status: "Shipped" },
  ]);

  const [filterText, setFilterText] = useState("");

  const deleteProduct = (id) => {
    setProducts(products.filter((p) => p.id !== id));
    alert("Product deleted successfully");
  };

  const updateStock = (id, newStock) => {
    setProducts(
      products.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, newStock) } : p
      )
    );
  };

  const updateOrderStatus = (id, newStatus) => {
    setOrders(
      orders.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
    );
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(filterText.toLowerCase())
  );

  const totalProducts = products.length;
  const pendingOrdersCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;
  const totalStockValue = products.reduce(
    (acc, p) => acc + p.stock * p.discountPrice,
    0
  );

  return (
    <div>
      <Header />
      <div className="min-h-screen bg-gray-100 p-6">
        <h1 className="text-3xl font-bold text-green-700 mb-6">
          Farmer Dashboard
        </h1>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold text-gray-700">Total Products</h3>
              <p className="text-4xl font-bold text-green-600 mt-2">{totalProducts}</p>
            </div>
            <span className="text-green-500 text-5xl">🛒</span>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold text-gray-700">Pending Orders</h3>
              <p className="text-4xl font-bold text-yellow-600 mt-2">{pendingOrdersCount}</p>
            </div>
            <span className="text-yellow-500 text-5xl">⏳</span>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold text-gray-700">Total Stock Value</h3>
              <p className="text-4xl font-bold text-blue-600 mt-2">₹{totalStockValue.toLocaleString()}</p>
            </div>
            <span className="text-blue-500 text-5xl">💰</span>
          </div>
        </div>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-4">My Products</h2>
          <div className="flex items-center mb-4 space-x-4">
            <input
              type="text"
              placeholder="Filter products by name..."
              className="px-4 py-2 border rounded-lg w-full md:w-1/2"
              onChange={(e) => setFilterText(e.target.value)}
              value={filterText}
            />
            <button 
              onClick={addproduct} 
              className="px-6 py-2 bg-green-700 text-white rounded-lg shadow hover:bg-green-800"
            >
              ➕ Add New Product
            </button>
          </div>
          
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-xl shadow-md p-4 flex flex-col hover:shadow-lg transition-shadow"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-32 w-full object-cover rounded-lg mb-3"
                  />
                  <h3 className="font-bold text-lg">{product.name}</h3>
                  <p className="text-green-700 font-semibold">
                    ₹{product.discountPrice}{" "}
                    <span className="text-gray-400 line-through ml-2">
                      ₹{product.price}
                    </span>
                  </p>
                  <p className="text-sm text-gray-600">Stock: {product.stock}</p>
                  <div className="flex justify-between mt-auto pt-3">
                    <button className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors">
                      Edit
                    </button>
                    <button
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      onClick={() => updateStock(product.id, product.stock - 1)}
                    >
                      -1 Stock
                    </button>
                    <button
                      className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      onClick={() => deleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center col-span-full">No products found matching your search.</p>
            )}
          </div>
        </section>

        <hr className="my-10" />

        <section>
          <h2 className="text-2xl font-semibold mb-4">Recent Orders</h2>
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-green-600 text-white">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">#{order.id}</td>
                    <td className="py-3 px-4">{order.product}</td>
                    <td className="py-3 px-4">{order.quantity}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold px-2 py-1 rounded-full text-xs ${
                          order.status === "Pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : order.status === "Confirmed"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="px-3 py-1 border rounded-lg text-gray-700"
                      >
                        <option>Pending</option>
                        <option>Confirmed</option>
                        <option>Shipped</option>
                        <option>Delivered</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default FarmerDashboard;