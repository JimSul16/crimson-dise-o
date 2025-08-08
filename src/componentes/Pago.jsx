import React, { useState, useEffect, useCallback } from 'react';
import { Navbar, Nav, Button, Container, Form, Row, Col } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import crimsonToneLogo from '../assets/CrimsonTone.jpg';
import prsBackground from '../assets/PRS.webp';

// Import Firestore
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { app } from '../firebase'; // Ajusta esta ruta si usas otro archivo o ruta para la configuración Firebase

const db = getFirestore(app);

function Pago() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [totalFinal, setTotalFinal] = useState(0);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('tarjeta');

  const updateCartAndTotals = useCallback(() => {
    const storedCart = JSON.parse(localStorage.getItem('carrito')) || [];
    setCartItems(storedCart);

    let calculatedSubtotal = 0;
    let totalItems = 0;
    storedCart.forEach(item => {
      calculatedSubtotal += (item.precio || 0) * (item.cantidad || 0);
      totalItems += (item.cantidad || 0);
    });
    setSubtotal(calculatedSubtotal);
    setTotalFinal(calculatedSubtotal);
    setCartItemCount(totalItems);
  }, []);

  useEffect(() => {
    document.getElementById('current-year-footer').textContent = new Date().getFullYear();
    updateCartAndTotals();
  }, [updateCartAndTotals]);

  const handleQuantityChange = (e, id) => {
    let newQuantity = parseInt(e.target.value);
    if (isNaN(newQuantity) || newQuantity < 1) {
      newQuantity = 1;
    }

    const updatedCart = cartItems.map(item =>
      item.id === id ? { ...item, cantidad: newQuantity } : item
    );
    localStorage.setItem('carrito', JSON.stringify(updatedCart));
    updateCartAndTotals();
  };

  const handleRemoveItem = (id) => {
    const updatedCart = cartItems.filter(item => item.id !== id);
    localStorage.setItem('carrito', JSON.stringify(updatedCart));
    updateCartAndTotals();
  };

  const handleFinalizePurchase = async (event) => {
    event.preventDefault();

    if (cartItems.length === 0) {
      alert('Tu carrito está vacío. Por favor, añade productos antes de proceder al pago.');
      return;
    }

    const formEnvio = document.getElementById('form-envio');
    if (!formEnvio.checkValidity()) {
      alert('Por favor, complete todos los campos obligatorios de envío.');
      formEnvio.reportValidity();
      return;
    }

    if (paymentMethod === 'tarjeta') {
      const numeroTarjeta = document.getElementById('numero-tarjeta');
      const fechaExpiracion = document.getElementById('fecha-expiracion');
      const cvv = document.getElementById('cvv');
      const nombreTarjeta = document.getElementById('nombre-tarjeta');

      if (!numeroTarjeta.checkValidity() || !fechaExpiracion.checkValidity() ||
        !cvv.checkValidity() || !nombreTarjeta.checkValidity()) {
        alert('Por favor, complete correctamente todos los campos de la tarjeta de crédito.');
        if (!numeroTarjeta.checkValidity()) numeroTarjeta.reportValidity();
        else if (!fechaExpiracion.checkValidity()) fechaExpiracion.reportValidity();
        else if (!cvv.checkValidity()) cvv.reportValidity();
        else if (!nombreTarjeta.checkValidity()) nombreTarjeta.reportValidity();
        return;
      }
    }

    // Preparar datos para guardar en Firestore
    const orderData = {
      carrito: cartItems,
      subtotal,
      totalFinal,
      metodoPago: paymentMethod,
      envio: {
        nombre: formEnvio.nombre.value,
        email: formEnvio.email.value,
        telefono: formEnvio.telefono.value,
        direccion: formEnvio.direccion.value,
        ciudad: formEnvio.ciudad.value,
        provincia: formEnvio.provincia.value,
        codigoPostal: formEnvio['codigo-postal'].value,
        notas: formEnvio.notas.value,
      },
      fecha: new Date(),
    };

    try {
      await addDoc(collection(db, 'ordenes'), orderData);

      alert('¡Muchas gracias por preferirnos! Su compra ha sido un éxito. ¡Vuelva pronto!');

      localStorage.removeItem('carrito');
      setCartItems([]);
      updateCartAndTotals();

      setTimeout(() => {
        navigate('/');
      }, 1500);

    } catch (error) {
      console.error('Error guardando la orden:', error);
      alert('Hubo un error al procesar su compra. Intente de nuevo.');
    }
  };

  // Estilos en línea para varias partes (mezcla con clases)
  const styles = {
    navbar: {
      backgroundColor: '#222',
      padding: '1rem',
    },
    logoImg: {
      height: '50px',
      cursor: 'pointer',
    },
    heroSection: {
      backgroundImage: `url(${prsBackground})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      height: '250px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      color: 'white',
      textShadow: '1px 1px 6px rgba(0,0,0,0.8)',
      marginBottom: '2rem',
    },
    heroContent: {
      textAlign: 'center',
    },
    highlightTone: {
      color: '#b22222', // un rojo oscuro para el "highlight"
      fontWeight: 'bold',
    },
    pagoContainer: {
      marginBottom: '3rem',
    },
    resumenCarrito: {
      backgroundColor: '#f9f9f9',
      padding: '1rem',
      borderRadius: '8px',
      boxShadow: '0 0 10px rgba(0,0,0,0.1)',
      marginBottom: '1rem',
      maxHeight: '600px',
      overflowY: 'auto',
    },
    listaProductosCarrito: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
    },
    productoCarrito: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '1rem',
      borderBottom: '1px solid #ddd',
      paddingBottom: '0.5rem',
    },
    imagenProducto: {
      width: '80px',
      height: '80px',
      marginRight: '1rem',
      flexShrink: 0,
    },
    detallesProducto: {
      flexGrow: 1,
    },
    cantidadInput: {
      width: '60px',
      marginLeft: '0.5rem',
    },
    btnEliminar: {
      backgroundColor: '#b22222',
      color: 'white',
      border: 'none',
      cursor: 'pointer',
      padding: '0.5rem 0.7rem',
      borderRadius: '4px',
      marginLeft: '0.5rem',
    },
    totalResumen: {
      borderTop: '2px solid #b22222',
      paddingTop: '1rem',
      marginTop: '1rem',
      fontWeight: 'bold',
      fontSize: '1.2rem',
    },
    informacionEnvio: {
      backgroundColor: '#f9f9f9',
      padding: '1rem',
      borderRadius: '8px',
      boxShadow: '0 0 10px rgba(0,0,0,0.1)',
      marginBottom: '1rem',
    },
    informacionPago: {
      backgroundColor: '#f9f9f9',
      padding: '1rem',
      borderRadius: '8px',
      boxShadow: '0 0 10px rgba(0,0,0,0.1)',
    },
    btnFinalizarCompra: {
      backgroundColor: '#b22222',
      borderColor: '#b22222',
      color: 'white',
      fontWeight: 'bold',
      padding: '1rem 2rem',
      fontSize: '1.2rem',
      borderRadius: '6px',
      cursor: 'pointer',
      marginTop: '1rem',
      display: 'block',
      width: '100%',
      maxWidth: '400px',
      marginLeft: 'auto',
      marginRight: 'auto',
    },
    footer: {
      backgroundColor: '#222',
      color: '#ddd',
      padding: '2rem 1rem',
      marginTop: '3rem',
    },
    footerLinks: {
      listStyle: 'none',
      padding: 0,
    },
    footerLinkItem: {
      marginBottom: '0.5rem',
    },
    footerLink: {
      color: '#ddd',
      textDecoration: 'none',
    }
  };

  return (
    <>
      <Navbar expand="lg" style={styles.navbar}>
        <Container fluid>
          <Navbar.Brand as={Link} to="/">
            <img src={crimsonToneLogo} alt="Crimson Tone Logo" style={styles.logoImg} />
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-nav-collapse" />
          <Navbar.Collapse id="main-nav-collapse">
            <Nav className="ms-auto main-nav-list">
              <Nav.Link as={Link} to="/">Inicio</Nav.Link>
              <Nav.Link as={Link} to="/#quienes-somos">¿Quiénes Somos?</Nav.Link>
              <Nav.Link as={Link} to="/#cobertura">Cobertura</Nav.Link>
              <Nav.Link as={Link} to="/guitarras">Guitarras</Nav.Link>
              <Nav.Link as={Link} to="/#contacto-footer">Contacto</Nav.Link>
              <Nav.Item className="cart-link">
                <Nav.Link as={Link} to="/pago">
                  <i className="fas fa-shopping-cart"></i> Carrito ({cartItemCount})
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <header className="hero-section" style={styles.heroSection}>
        <div style={styles.heroContent}>
          <h1>TU <span style={styles.highlightTone}>CARRITO</span> DE COMPRAS</h1>
          <p>Tu compra no será exitosa si no finalizas el pago</p>
        </div>
      </header>

      <Container fluid="md" className="pago-container" style={styles.pagoContainer}>
        <Row>
          <Col md={6}>
            <section className="resumen-carrito" style={styles.resumenCarrito}>
              <h3>Resumen del carrito</h3>
              <ul style={styles.listaProductosCarrito}>
                {cartItems.length === 0 && <li>El carrito está vacío.</li>}
                {cartItems.map(item => (
                  <li key={item.id} style={styles.productoCarrito}>
                    <img src={item.imagen} alt={item.nombre} style={styles.imagenProducto} />
                    <div style={styles.detallesProducto}>
                      <h5>{item.nombre}</h5>
                      <p>Precio unitario: ${item.precio}</p>
                      <Form.Group controlId={`cantidad-${item.id}`}>
                        <Form.Label>Cantidad:</Form.Label>
                        <Form.Control
                          type="number"
                          min="1"
                          value={item.cantidad}
                          onChange={(e) => handleQuantityChange(e, item.id)}
                          style={styles.cantidadInput}
                        />
                      </Form.Group>
                      <p>Subtotal: ${item.precio * item.cantidad}</p>
                    </div>
                    <Button
                      style={styles.btnEliminar}
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Eliminar ${item.nombre} del carrito`}
                    >
                      Eliminar
                    </Button>
                  </li>
                ))}
              </ul>
              <div style={styles.totalResumen}>
                <p>Subtotal: ${subtotal.toFixed(2)}</p>
                <p>Total: ${totalFinal.toFixed(2)}</p>
              </div>
            </section>
          </Col>

          <Col md={6}>
            <Form id="form-envio" onSubmit={handleFinalizePurchase}>
              <section className="informacion-envio" style={styles.informacionEnvio}>
                <h3>Información de envío</h3>
                <Form.Group controlId="nombre" className="mb-3">
                  <Form.Label>Nombre completo</Form.Label>
                  <Form.Control type="text" placeholder="Nombre y Apellido" required />
                </Form.Group>
                <Form.Group controlId="email" className="mb-3">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control type="email" placeholder="ejemplo@mail.com" required />
                </Form.Group>
                <Form.Group controlId="telefono" className="mb-3">
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control type="tel" placeholder="+54 9 11 1234 5678" required />
                </Form.Group>
                <Form.Group controlId="direccion" className="mb-3">
                  <Form.Label>Dirección</Form.Label>
                  <Form.Control type="text" placeholder="Calle y número" required />
                </Form.Group>
                <Form.Group controlId="ciudad" className="mb-3">
                  <Form.Label>Ciudad</Form.Label>
                  <Form.Control type="text" placeholder="Ciudad" required />
                </Form.Group>
                <Form.Group controlId="provincia" className="mb-3">
                  <Form.Label>Provincia</Form.Label>
                  <Form.Control type="text" placeholder="Provincia" required />
                </Form.Group>
                <Form.Group controlId="codigo-postal" className="mb-3">
                  <Form.Label>Código Postal</Form.Label>
                  <Form.Control type="text" placeholder="Código Postal" required />
                </Form.Group>
                <Form.Group controlId="notas" className="mb-3">
                  <Form.Label>Notas (opcional)</Form.Label>
                  <Form.Control as="textarea" rows={3} placeholder="Información adicional..." />
                </Form.Group>
              </section>

              <section className="informacion-pago" style={styles.informacionPago}>
                <h3>Información de pago</h3>
                <Form.Check
                  type="radio"
                  id="tarjeta"
                  label="Tarjeta de crédito"
                  name="paymentMethod"
                  value="tarjeta"
                  checked={paymentMethod === 'tarjeta'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mb-3"
                />
                <Form.Check
                  type="radio"
                  id="paypal"
                  label="Paypal"
                  name="paymentMethod"
                  value="paypal"
                  checked={paymentMethod === 'paypal'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mb-3"
                />

                {paymentMethod === 'tarjeta' && (
                  <>
                    <Form.Group controlId="numero-tarjeta" className="mb-3">
                      <Form.Label>Número de tarjeta</Form.Label>
                      <Form.Control
                        type="text"
                        maxLength="16"
                        placeholder="1234 5678 9012 3456"
                        pattern="\d{16}"
                        required
                      />
                    </Form.Group>
                    <Form.Group controlId="fecha-expiracion" className="mb-3">
                      <Form.Label>Fecha de expiración</Form.Label>
                      <Form.Control
                        type="month"
                        placeholder="MM/AAAA"
                        required
                      />
                    </Form.Group>
                    <Form.Group controlId="cvv" className="mb-3">
                      <Form.Label>CVV</Form.Label>
                      <Form.Control
                        type="text"
                        maxLength="4"
                        pattern="\d{3,4}"
                        placeholder="123"
                        required
                      />
                    </Form.Group>
                    <Form.Group controlId="nombre-tarjeta" className="mb-3">
                      <Form.Label>Nombre en la tarjeta</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Nombre y apellido"
                        required
                      />
                    </Form.Group>
                  </>
                )}

                {paymentMethod === 'paypal' && (
                  <p>Pagarás a través de PayPal (simulado).</p>
                )}

                <Button type="submit" style={styles.btnFinalizarCompra}>
                  Finalizar compra
                </Button>
              </section>
            </Form>
          </Col>
        </Row>
      </Container>

      <footer style={styles.footer} id="contacto-footer">
        <Container>
          <Row>
            <Col md={4}>
              <h5>Crimson Tone</h5>
              <ul style={styles.footerLinks}>
                <li style={styles.footerLinkItem}><a href="/#quienes-somos" style={styles.footerLink}>¿Quiénes Somos?</a></li>
                <li style={styles.footerLinkItem}><a href="/#cobertura" style={styles.footerLink}>Cobertura</a></li>
                <li style={styles.footerLinkItem}><a href="/guitarras" style={styles.footerLink}>Guitarras</a></li>
                <li style={styles.footerLinkItem}><a href="/pago" style={styles.footerLink}>Pago</a></li>
              </ul>
            </Col>
            <Col md={4}>
              <h5>Contacto</h5>
              <p>Teléfono: +54 9 11 1234 5678</p>
              <p>Email: contacto@crimsontone.com</p>
              <p>Dirección: Av. Siempre Viva 742, Ciudad</p>
            </Col>
            <Col md={4} className="text-center">
              <p>© <span id="current-year-footer"></span> Crimson Tone. Todos los derechos reservados.</p>
            </Col>
          </Row>
        </Container>
      </footer>
    </>
  );
}

export default Pago;
