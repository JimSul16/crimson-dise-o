import React, { useState, useEffect } from 'react';
import { Container, Form, Tab, Tabs, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Header from './Header';  // Importamos el Header con la lógica del usuario
import prsBackground from '../assets/PRS.webp';
import './Login.css';

// Firebase
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

function Login() {
  const [key, setKey] = useState('login');

  // Estados Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Estados Registro
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Estado para usuario
  const [userEmail, setUserEmail] = useState(localStorage.getItem("userEmail") || null);
  const navigate = useNavigate();

  useEffect(() => {
    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
      currentYearElement.textContent = new Date().getFullYear();
    }
  }, []);

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const cred = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);

      if (!cred.user) {
        alert("Usuario no autenticado correctamente.");
        return;
      }

      localStorage.setItem("userEmail", cred.user.email);
      setUserEmail(cred.user.email);

      alert(`Bienvenido ${cred.user.email}`);

      // Limpiar campos login
      setLoginEmail('');
      setLoginPassword('');

      navigate("/guitarras");
    } catch (err) {
      alert(err.message);
    }
  };

  // Registro
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const cred = await createUserWithEmailAndPassword(auth, regEmail, regPassword);

      await setDoc(doc(db, "usuarios", cred.user.uid), {
        username: regUsername,
        email: regEmail,
        rol: "cliente"
      });

      alert("Cuenta creada con éxito. Ahora inicia sesión.");

      // Limpiar campos registro
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');

      setKey('login');
    } catch (err) {
      alert(err.message);
    }
  };

  const headerStyle = {
    backgroundImage: `url(${prsBackground})`,
  };

  return (
    <>
      {/* Aquí usamos el Header y le pasamos 0 items en carrito, lo puedes adaptar */}
      <Header cartItemCount={0} />

      <header className="hero-section" id="guitarras-home" style={headerStyle}>
        <div className="hero-content">
          <h1>ACCESO</h1>
          <p>Inicia sesión o regístrate para acceder a tu cuenta.</p>
        </div>
      </header>

      <main className="auth-section">
        <Container className="auth-container">
          <Tabs
            id="auth-tabs-controlled"
            activeKey={key}
            onSelect={(k) => setKey(k)}
            className="mb-3 auth-tabs"
            unmountOnExit
          >
            {/* LOGIN */}
            <Tab eventKey="login" title="Iniciar Sesión" tabClassName="tab-button">
              <div id="login-form" className="auth-form">
                <h2>Iniciar Sesión</h2>
                <Form onSubmit={handleLogin}>
                  <Form.Group className="form-group" controlId="login-email">
                    <Form.Label>Correo Electrónico:</Form.Label>
                    <Form.Control 
                      type="email" 
                      value={loginEmail} 
                      onChange={(e) => setLoginEmail(e.target.value)} 
                      required 
                    />
                  </Form.Group>
                  <Form.Group className="form-group" controlId="login-password">
                    <Form.Label>Contraseña:</Form.Label>
                    <Form.Control 
                      type="password" 
                      value={loginPassword} 
                      onChange={(e) => setLoginPassword(e.target.value)} 
                      required 
                    />
                  </Form.Group>
                  <Button type="submit" className="btn">Acceder</Button>
                </Form>
              </div>
            </Tab>

            {/* REGISTRO */}
            <Tab eventKey="register" title="Registrarse" tabClassName="tab-button">
              <div id="register-form" className="auth-form">
                <h2>Registrarse</h2>
                <Form onSubmit={handleRegister}>
                  <Form.Group className="form-group" controlId="register-username">
                    <Form.Label>Nombre de Usuario:</Form.Label>
                    <Form.Control 
                      type="text" 
                      value={regUsername} 
                      onChange={(e) => setRegUsername(e.target.value)} 
                      required 
                    />
                  </Form.Group>
                  <Form.Group className="form-group" controlId="register-email">
                    <Form.Label>Correo Electrónico:</Form.Label>
                    <Form.Control 
                      type="email" 
                      value={regEmail} 
                      onChange={(e) => setRegEmail(e.target.value)} 
                      required 
                    />
                  </Form.Group>
                  <Form.Group className="form-group" controlId="register-password">
                    <Form.Label>Contraseña:</Form.Label>
                    <Form.Control 
                      type="password" 
                      value={regPassword} 
                      onChange={(e) => setRegPassword(e.target.value)} 
                      required 
                    />
                  </Form.Group>
                  <Button type="submit" className="btn">Crear Cuenta</Button>
                </Form>
              </div>
            </Tab>
          </Tabs>
        </Container>
      </main>

      <footer className="main-footer" id="contacto-footer">
        <Container className="footer-content">
          <div className="social-media">
            <h4>Nuestras Redes</h4>
            <ul>
              <li><a href="https://instagram.com/Crimson_Tone" target="_blank" rel="noopener noreferrer"><i className="fab fa-instagram"></i> Crimson_Tone</a></li>
              <li><a href="https://facebook.com/CrimsonToneEcuador" target="_blank" rel="noopener noreferrer"><i className="fab fa-facebook"></i> Crimson Tone Ecuador</a></li>
            </ul>
          </div>
          <div className="contact-info">
            <h4>Contacto</h4>
            <p><i className="fas fa-envelope"></i> Correo electrónico: <a href="mailto:crimson@tone.com">crimson@tone.com</a></p>
            <p><i className="fas fa-phone"></i> Contacto: + 593 987 269 974</p>
          </div>
          <div className="copyright">
            <p>© <span id="current-year"></span> Crimson Tone. Derechos Reservados.</p>
          </div>
        </Container>
      </footer>
    </>
  );
}

export default Login;
