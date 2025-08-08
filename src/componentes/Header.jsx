import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import crimsonToneLogo from '../assets/CrimsonTone.jpg';

import { signOut } from "firebase/auth";
import { auth } from '../firebase';

function Header({ cartItemCount }) {
  const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail') || null);
  const navigate = useNavigate();

  useEffect(() => {
    // Puedes agregar un listener Firebase auth.onAuthStateChanged para actualizar el estado en tiempo real si quieres
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('userEmail');
      setUserEmail(null);
      navigate('/login');
    } catch (error) {
      alert("Error cerrando sesión: " + error.message);
    }
  };

  return (
    <Navbar expand="lg" className="navbar-custom" fixed="top">
      <Container fluid>
        <Navbar.Brand as={Link} to="/">
          <img src={crimsonToneLogo} alt="Crimson Tone Logo" className="logo-img" />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav-collapse" />
        <Navbar.Collapse id="main-nav-collapse">
          <Nav className="ms-auto main-nav-list">
            <Nav.Link as={Link} to="/">Inicio</Nav.Link>
            <Nav.Link as={Link} to="/#quienes-somos">¿Quiénes Somos?</Nav.Link>
            <Nav.Link as={Link} to="/#cobertura">Cobertura</Nav.Link>
            <Nav.Link as={Link} to="/guitarras">Guitarras</Nav.Link>
            <Nav.Link as={Link} to="/#contacto-footer">Contacto</Nav.Link>

            {userEmail ? (
              <>
                <Nav.Item className="d-flex align-items-center me-2" style={{ color: 'white' }}>
                  Hola, {userEmail}
                </Nav.Item>
                <Button variant="outline-light" onClick={handleLogout}>Cerrar Sesión</Button>
              </>
            ) : (
              <Nav.Link as={Link} to="/login" className="btn-login active-link-style">Login</Nav.Link>
            )}

            <Nav.Item className="cart-link ms-3">
              <Nav.Link as={Link} to="/pago">
                <i className="fas fa-shopping-cart"></i> Carrito ({cartItemCount})
              </Nav.Link>
            </Nav.Item>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Header;
