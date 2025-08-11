import React, { useState } from 'react';
import './Sidebar.css';
import { Link } from 'react-router-dom';
import add_product_icon from '../../assets/Product_Cart.svg';
import list_product_icon from '../../assets/Product_list_icon.svg';
import menu_icon from '../../assets/menu.svg'; 

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true); // open by default

  return (
    <>
      <div className="sidebar-toggle" onClick={() => setIsOpen(!isOpen)}>
        <img src={menu_icon} alt="menu" />
      </div>

      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <Link to="/addproduct" style={{ textDecoration: 'none' }}>
          <div className="sidebar-item-addproduct">
            <img src={add_product_icon} alt="" />
            <p>Add Product</p>
          </div>
        </Link>

        <Link to="/listproduct" style={{ textDecoration: 'none' }}>
          <div className="sidebar-item">
            <img src={list_product_icon} alt="" />
            <p>Product List</p>
          </div>
        </Link>
      </div>
    </>
  );
};

export default Sidebar;
