import express from 'express';

const router = express.Router();

router.get('/', (req, res) => res.render('index', { title: 'Monumentos de Málaga' }));
router.get('/login', (req, res) => res.render('login', { title: 'Login', error: null }));

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === '1234') {
    req.session.user = { username: 'admin' }
    res.redirect('/');
  } else {
    res.render('login', { title: 'Login', error: 'Usuario o contraseña incorrectos' });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
})

export default router;