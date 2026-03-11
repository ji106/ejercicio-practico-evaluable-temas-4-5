var userLog = document.getElementById('btn-login') === null

var map = L.map('map');
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map)
map.setView([36.71951, -4.42016], 14)

fetch('/data/monumentos.geojson')
.then((res) => {
    if (res.ok) return res.json()
})
.then((data) => {
    data.features.forEach((feature) => {
        const coords = [feature.geometry.coordinates[1], feature.geometry.coordinates[0]]
        const marker = L.marker(coords).addTo(map);

        marker.addEventListener('click', () => {
            Swal.fire({
                title: feature.properties.NOMBRE,
                html: `<p><strong>Dirección:</strong> ${feature.properties.DIRECCION}</p><p>${feature.properties.DESCRIPCION}</p>`,
                icon: 'info'
            })
        })

        const lista = document.getElementById('lista-monumentos')
        const item = document.createElement('div')
        item.classList.add('p-3', 'border-bottom')

        var favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]')
        var esFavorito = favoritos.includes(feature.properties.NOMBRE)

        item.innerHTML = `
            <h4>${feature.properties.NOMBRE}</h4>
            <p class="text-muted">${feature.properties.DIRECCION}</p>
            ${userLog ? `<button class="btn btn-outline-secondary btn-sm btn-fav">${esFavorito ? '♥' : '♡'}</button>` : ''}
        `

        if (userLog) {
            item.querySelector('.btn-fav').addEventListener('click', () => {
                var favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]')
                if (favoritos.includes(feature.properties.NOMBRE)) {
                    favoritos = favoritos.filter(f => f !== feature.properties.NOMBRE)
                } else {
                    favoritos.push(feature.properties.NOMBRE)
                }
                localStorage.setItem('favoritos', JSON.stringify(favoritos))
                item.querySelector('.btn-fav').textContent = favoritos.includes(feature.properties.NOMBRE) ? '♥' : '♡'
            })
        }

        lista.appendChild(item)
    })
})

var btnLogin = document.getElementById('btn-login')
if (btnLogin) {
    btnLogin.addEventListener('click', () => {
        Swal.fire({
            title: 'Iniciar Sesión',
            html: `
                <div>
                    <label class="form-label">Usuario</label>
                    <input type="text" id="user" class="form-control">
                </div>
                <div>
                    <label class="form-label">Contraseña</label>
                    <input type="password" id="password" class="form-control">
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Entrar',
            cancelButtonText: 'Cancelar'
        }).then((respuesta) => {
            if (respuesta.isConfirmed) {
                const username = document.getElementById('user').value
                const password = document.getElementById('password').value
                fetch('/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                }).then((res) => {
                    if (res.ok) {
                        Swal.fire({
                            icon: 'success',
                            title: `Bienvenido, ${username}!`,
                            toast: true,
                            position: 'top-end',
                            showConfirmButton: false,
                            timer: 1500
                        }). then(() => {
                            window.location.href = '/'
                        })
                    }
                    else Swal.fire({ icon: 'error', text: 'Usuario o contraseña incorrectos' })
                })
            }
        })
    })
}