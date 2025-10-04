import { Route, Routes } from "react-router-dom";
import './App.css'
import Address from './Address'
import Cart from './Cart';
import Categorys from './Categorys';
import Checkout from './Checkout';
import Delivery from './Delivery';
import Footer from './Footer';
import Header from './Header';
import Home from './Home';
import Login from './login';
import Notifications from './Notifications';
import Order from './Order';
import OrderItem from './OrderItem';
import OrderConfirmation from './OrderConfirmation'
import Payment from './Payment'
import Product from "./Product";
import ProductDetails from './ProductDetails';
import ProductList from './ProductList';
import Profiles from './Profiles';
import Register from './register';
import Reviews from './Reviews';
import UserDashboard from './UserDashboard';
import Welcome from "./Welcome";
import Wishlist from './Wishlist';
import AddProductList from "./AddProductList";
import FarmerDashboard from "./FarmerDashboard";
import AdminDashboard from './AdminDashboard';
import Profileinformation from "./Profileinformation";

function App() {
  
  return (
    <>
      <Routes>
        <Route path="/address" element={<Address />}></Route>
        <Route path="/addproductlist" element={<AddProductList/>}></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route path="/register" element={<Register />}></Route>
        <Route path="/" element={<Welcome />}></Route>
        <Route path="/home" element={<Home />}></Route>
        <Route path="/profiles" element={<Profiles />}></Route>
        <Route path="/profileinformation" element={<Profileinformation/>}></Route>
        <Route path="/order" element={<Order/>}></Route>
        <Route path="/orderitem" element={<OrderItem/>}></Route>
        <Route path="/orderconfirmation" element={<OrderConfirmation/>}></Route>
        <Route path="/product" element={<Product />}></Route>
        <Route path="/productdetails" element={<ProductDetails/>}></Route>
        <Route path="/productlist" element={<ProductList/>}></Route>
        <Route path="/payment" element={<Payment/>}></Route>
        <Route path="/checkout" element={<Checkout/>}></Route>
        <Route path="/cart" element={<Cart/>}></Route>
        <Route path="/category" element={<Categorys/>}></Route>
        <Route path="/delivery" element={<Delivery/>}></Route>
        <Route path="/userdashboard" element={<UserDashboard/>}></Route>
        <Route path="/farmer-dashboard" element={<FarmerDashboard/>}></Route>
        <Route path="/admin-dashboard" element={<AdminDashboard/>}></Route>
        <Route path="/wishlist" element={<Wishlist/>}></Route>



      </Routes>
      <Footer/>
    </>
  )
}

export default App
