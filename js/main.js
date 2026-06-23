/* ==========================================================================
   1. REGISTRO DE DATOS LOCALES (LOCALSTORAGE)
   ========================================================================== */

const categoriasPorDefecto = ["Laptop", "Desktop", "Componentes", "Accesorios"];

const productosPorDefecto = [
    { id: "1", titulo: "Laptop Gamer Asus TUF", categoria: "Laptop", desc: "Procesador Ryzen 7\nTarjeta Gráfica RTX 4050\n512GB SSD NVMe M.2", precio: 9200, descuento: 8, destacado: true, stock: true, imagen: "fa-solid fa-laptop" },
    { id: "2", titulo: "PC Oficina Master", categoria: "Desktop", desc: "Procesador Intel Core i3\n8GB Memoria RAM\n480GB Almacenamiento SSD", precio: 3150, descuento: 0, destacado: false, stock: true, imagen: "fa-solid fa-computer" },
    { id: "3", titulo: "MacBook Air M2", categoria: "Laptop", desc: "Pantalla Liquid Retina 13.6\"\nChip M2 de Apple\n8GB Memoria Unificada", precio: 10800, descuento: 10, destacado: true, stock: true, imagen: "fa-solid fa-laptop" },
    { id: "4", titulo: "Teclado Mecánico Corsair K55", categoria: "Accesorios", desc: "Teclas Macro Dedicadas\nRetroiluminación RGB Dinámica\nResistente al Polvo y Derrames", precio: 650, descuento: 0, destacado: true, stock: true, imagen: "fa-solid fa-keyboard" }
];

let categorias = JSON.parse(localStorage.getItem('techzone_categories')) || categoriasPorDefecto;
if (!localStorage.getItem('techzone_categories')) localStorage.setItem('techzone_categories', JSON.stringify(categorias));

let inventario = JSON.parse(localStorage.getItem('techzone_inventory')) || productosPorDefecto;
if (!localStorage.getItem('techzone_inventory')) localStorage.setItem('techzone_inventory', JSON.stringify(inventario));

let carrito = JSON.parse(localStorage.getItem('techzone_cart')) || [];

/* ==========================================================================
   2. DISTRIBUIDOR DE INICIALIZACIÓN (DOM LOADED)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    actualizarContadorCarrito();
    
    // Si estamos en el Panel de Administración
    if (document.querySelector('#form-add-product')) {
        inicializarPanelAdminCompleto();
    }
    
    // Si estamos en el Index (Página de Inicio)
    if (document.querySelector('.hero-section') || document.querySelector('.carousel-container')) {
        inyectarCategoriasInicio();
        inyectarCarruselDestacados();
        inicializarMovimientoCarrusel();
    }

    // Si estamos en la Tienda / Catálogo General
    if (document.querySelector('.products-grid')) {
        inyectarProductosTienda();
        inicializarBotonesCompra();
    }
    
    if (document.querySelector('.product-detail-section')) {
        inicializarDetalleProducto();
    }
    
    if (document.querySelector('.cart-items-list')) {
        renderizarCarrito();
    }
    
    if (document.querySelector('.catalog-content') && document.querySelector('.product-card') && !document.querySelector('.products-grid')) {
        inicializarConfiguradorPC();
    }
});

/* ==========================================================================
   3. NUEVO: LÓGICA DINÁMICA DE CATEGORÍAS Y CARRUSEL EN EL INICIO
   ========================================================================== */

// Inyectar las categorías en la página principal para que se vean todas las creadas
function inyectarCategoriasInicio() {
    const contenedorCategorias = document.querySelector('.categories-grid'); // Asegúrate de tener esta clase o id en tu HTML de inicio
    if (!contenedorCategorias) return;

    contenedorCategorias.innerHTML = '';
    categorias.forEach(cat => {
        let icono = "fa-solid fa-box";
        if (cat === "Laptop") icono = "fa-solid fa-laptop";
        if (cat === "Desktop") icono = "fa-solid fa-computer";
        if (cat === "Componentes") icono = "fa-solid fa-microchip";
        if (cat === "Accesorios") icono = "fa-solid fa-keyboard";

        const cardCatHTML = `
            <a href="productos.html?categoria=${encodeURIComponent(cat)}" class="category-card" style="text-decoration: none; color: white;">
                <div class="category-icon" style="font-size: 2.5rem; color: var(--accent-cyan); margin-bottom: 10px; text-align: center;">
                    <i class="${icono}"></i>
                </div>
                <h3 style="text-align: center; font-size: 1.1rem; margin: 0;">${cat}</h3>
            </a>
        `;
        contenedorCategorias.insertAdjacentHTML('beforeend', cardCatHTML);
    });
}

// Inyectar los productos marcados como "destacados" dentro del contenedor del carrusel
function inyectarCarruselDestacados() {
    const carruselTrack = document.querySelector('.carousel-track'); // Contenedor interno que se mueve
    if (!carruselTrack) return;

    carruselTrack.innerHTML = '';
    // Filtrar solo los productos que el dueño marcó como destacados
    const productosDestacados = inventario.filter(p => p.destacado);

    if (productosDestacados.length === 0) {
        carruselTrack.innerHTML = `<p style="color: var(--text-secondary); width: 100%; text-align: center; padding: 20px;">No hay productos destacados para mostrar en este momento.</p>`;
        return;
    }

    productosDestacados.forEach(prod => {
        const tieneDescuento = prod.descuento > 0;
        const precioFinal = tieneDescuento ? prod.precio - (prod.precio * (prod.descuento / 100)) : prod.precio;
        const badgeOferta = tieneDescuento ? `<span class="badge-offer">-${prod.descuento}%</span>` : '';
        const precioViejoHTML = tieneDescuento ? `<p class="old-price">Q${parseInt(prod.precio).toLocaleString('es-GT')}</p>` : '';

        const tarjetaCarrusel = `
            <div class="product-card" style="min-width: 280px; margin: 0 10px; flex-shrink: 0;">
                <div class="product-image">
                    <i class="${prod.imagen}"></i>
                    ${badgeOferta}
                </div>
                <div class="product-info">
                    <span class="product-cat">${prod.categoria}</span>
                    <h3 class="product-title">${prod.titulo}</h3>
                    <div class="product-price-row">
                        <div>
                            ${precioViejoHTML}
                            <p class="current-price">Q${Math.round(precioFinal).toLocaleString('es-GT')}</p>
                        </div>
                        <button class="btn-cart-add" onclick="añadirAlCarrito('${prod.id}', '${prod.titulo}', ${precioFinal}, '${prod.imagen}', 1)">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        carruselTrack.insertAdjacentHTML('beforeend', tarjetaCarrusel);
    });
}

// Lógica de movimiento usando botones de flechas (Prev / Next)
function inicializarMovimientoCarrusel() {
    const track = document.querySelector('.carousel-track');
    const btnPrev = document.querySelector('.carousel-btn.prev');
    const btnNext = document.querySelector('.carousel-btn.next');

    if (!track || !btnPrev || !btnNext) return;

    let posicionActual = 0;
    // Ancho aproximado de cada tarjeta + su margen
    const desplazamiento = 300; 

    btnNext.addEventListener('click', () => {
        const maxScroll = track.scrollWidth - track.parentElement.clientWidth;
        if (posicionActual < maxScroll) {
            posicionActual += desplazamiento;
            if (posicionActual > maxScroll) posicionActual = maxScroll;
            track.style.transform = `translateX(-${posicionActual}px)`;
        }
    });

    btnPrev.addEventListener('click', () => {
        if (posicionActual > 0) {
            posicionActual -= desplazamiento;
            if (posicionActual < 0) posicionActual = 0;
            track.style.transform = `translateX(-${posicionActual}px)`;
        }
    });
}

/* ==========================================================================
   4. DESPLIEGUE PÚBLICO (CATÁLOGO GENERAL)
   ========================================================================== */
function inyectarProductosTienda() {
    const grid = document.querySelector('.products-grid');
    if (!grid) return;
    grid.innerHTML = '';

    // NUEVO: Verificar si venimos desde un clic de categorías del inicio (?categoria=X)
    const urlParams = new URLSearchParams(window.location.search);
    const filtroCategoria = urlParams.get('categoria');

    const productosAFiltrar = filtroCategoria 
        ? inventario.filter(p => p.categoria.toLowerCase() === filtroCategoria.toLowerCase())
        : inventario;

    if (productosAFiltrar.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:40px; color:var(--text-secondary);"><p>No se encontraron productos en esta categoría.</p></div>`;
        return;
    }

    productosAFiltrar.forEach(prod => {
        const tieneDescuento = prod.descuento > 0;
        const precioFinal = tieneDescuento ? prod.precio - (prod.precio * (prod.descuento / 100)) : prod.precio;
        
        const badgeOferta = tieneDescuento ? `<span class="badge-offer">-${prod.descuento}% OFF</span>` : '';
        const precioViejoHTML = tieneDescuento ? `<p class="old-price">Q${parseInt(prod.precio).toLocaleString('es-GT')}</p>` : '';
        const badgeStock = !prod.stock ? `<span style="position:absolute; bottom:10px; right:10px; background:#ef4444; color:white; padding:2px 8px; border-radius:4px; font-size:0.75rem;">Agotado</span>` : '';

        const listaEspecificaciones = prod.desc.split('\n').map(linea => {
            if(linea.trim() === "") return "";
            return `<li style="margin-bottom:3px; font-size:0.8rem; color:var(--text-secondary);"><i class="fa-solid fa-check" style="color:var(--accent-cyan); font-size:0.7rem; margin-right:5px;"></i>${linea}</li>`;
        }).join('');

        const tarjetaHTML = `
            <div class="product-card" style="opacity: ${prod.stock ? '1' : '0.6'}; position:relative;">
                <div class="product-image">
                    <i class="${prod.imagen}"></i>
                    ${badgeOferta}
                    ${badgeStock}
                </div>
                <div class="product-info">
                    <span class="product-cat">${prod.categoria}</span>
                    <a href="producto.html" class="product-title-link">
                        <h3 class="product-title">${prod.titulo}</h3>
                    </a>
                    <ul style="list-style:none; padding:0; margin:10px 0 15px 0;">
                        ${listaEspecificaciones}
                    </ul>
                    <div class="product-price-row">
                        <div>
                            ${precioViejoHTML}
                            <p class="current-price">Q${Math.round(precioFinal).toLocaleString('es-GT')}</p>
                        </div>
                        <button class="btn-cart-add" ${!prod.stock ? 'disabled style="opacity:0.3; cursor:not-allowed;"' : ''}>
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.insertAdjacentHTML('beforeend', tarjetaHTML);
    });
}

function inicializarBotonesCompra() {
    const gridProductos = document.querySelector('.products-grid');
    if (!gridProductos) return;
    
    gridProductos.addEventListener('click', (e) => {
        const boton = e.target.closest('.btn-cart-add');
        if (!boton) return;

        const tarjeta = boton.closest('.product-card');
        const titulo = tarjeta.querySelector('.product-title').textContent;
        const precioTexto = tarjeta.querySelector('.current-price').textContent;
        const precio = parseFloat(precioTexto.replace(/[^0-9.]/g, ''));
        const icono = tarjeta.querySelector('.product-image i').className;
        const id = titulo.toLowerCase().replace(/\s+/g, '-');

        añadirAlCarrito(id, titulo, precio, icono, 1);
    });
}

/* ==========================================================================
   5. PANEL DE CONTROL CRUD COMPLETO (ADMIN)
   ========================================================================== */
function inicializarPanelAdminCompleto() {
    const formProducto = document.querySelector('#form-add-product');
    const formCategoria = document.querySelector('#form-add-category');
    const selectCat = document.querySelector('#prod-cat');
    const contenedorCat = document.querySelector('#admin-categories-container');
    const tablaBody = document.querySelector('#table-products-body');
    
    const btnCancelar = document.querySelector('#btn-cancel-edit');
    const formTitle = document.querySelector('#form-title');

    function actualizarInterfazCategorias() {
        localStorage.setItem('techzone_categories', JSON.stringify(categorias));
        if (selectCat) selectCat.innerHTML = categorias.map(c => `<option value="${c}">${c}</option>`).join('');
        if (contenedorCat) {
            contenedorCat.innerHTML = categorias.map((c, i) => `
                <span onclick="eliminarCategoriaAdmin(${i})" style="background: rgba(6, 182, 212, 0.12); border: 1px solid var(--border-color); color: white; padding: 6px 12px; border-radius: 6px; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                    ${c} <i class="fa-solid fa-trash-can" style="font-size:0.75rem; color:#ef4444;"></i>
                </span>
            `).join('');
        }
    }

    function renderTablaInventario() {
        if (!tablaBody) return;
        tablaBody.innerHTML = '';

        if (inventario.length === 0) {
            tablaBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px; color:var(--text-secondary);">Sin artículos registrados.</td></tr>`;
            return;
        }

        inventario.forEach(prod => {
            const precioDescuento = prod.descuento > 0 ? prod.precio - (prod.precio * (prod.descuento / 100)) : prod.precio;
            const statusStock = prod.stock ? '<span style="color:#22c55e; font-weight:bold;">● Activo</span>' : '<span style="color:#ef4444; font-weight:bold;">○ Agotado</span>';
            const etiquetaDestacado = prod.destacado ? ' <span style="background:#eab308; color:#0f172a; font-size:0.7rem; padding:1px 5px; border-radius:3px; font-weight:bold; margin-left:5px;">Destacado</span>' : '';

            const resumenEspecificaciones = prod.desc.split('\n').filter(l => l.trim() !== "").join(' | ');

            const fila = `
                <tr style="border-bottom: 1px solid var(--border-color); background-color: var(--bg-surface);">
                    <td style="padding: 15px; font-size: 1.4rem; color: var(--accent-cyan); text-align:center;"><i class="${prod.imagen}"></i></td>
                    <td style="padding: 15px;">
                        <span style="font-weight: bold; color: white; font-size:1rem;">${prod.titulo}</span> ${etiquetaDestacado}
                        <p style="margin:4px 0 0 0; font-size:0.8rem; color:var(--text-secondary); max-width:400px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${resumenEspecificaciones}</p>
                    </td>
                    <td style="padding: 15px; color: white;">${prod.categoria}</td>
                    <td style="padding: 15px; color: white; font-weight:bold;">
                        Q${Math.round(precioDescuento).toLocaleString('es-GT')}
                        ${prod.descuento > 0 ? `<span style="color:#ef4444; font-size:0.75rem; display:block; font-weight:normal; text-decoration:line-through;">Q${prod.precio} (-${prod.descuento}%)</span>` : ''}
                    </td>
                    <td style="padding: 15px;">${statusStock}</td>
                    <td style="padding: 15px; text-align: center;">
                        <div style="display:flex; gap:8px; justify-content:center;">
                            <button onclick="cargarProductoParaEditar('${prod.id}')" style="background:rgba(6,182,212,0.2); border:1px solid var(--accent-cyan); color:var(--accent-cyan); padding:6px 10px; border-radius:4px; cursor:pointer;"><i class="fa-solid fa-pen-to-square"></i></button>
                            <button onclick="eliminarProductoAdmin('${prod.id}')" style="background:rgba(239,68,68,0.2); border:1px solid #ef4444; color:#ef4444; padding:6px 10px; border-radius:4px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `;
            tablaBody.insertAdjacentHTML('beforeend', fila);
        });
    }

    if (formCategoria) {
        formCategoria.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputCat = document.querySelector('#new-cat-name');
            const nombreCat = inputCat.value.trim();

            if (nombreCat && !categorias.includes(nombreCat)) {
                categorias.push(nombreCat);
                actualizarInterfazCategorias();
                inputCat.value = '';
            }
        });
    }

    if (formProducto) {
        formProducto.addEventListener('submit', (e) => {
            e.preventDefault();

            const idEdicion = document.querySelector('#prod-id').value;
            const titulo = document.querySelector('#prod-title').value;
            const categoria = document.querySelector('#prod-cat').value;
            const stock = document.querySelector('#prod-stock').value === "true";
            const precio = parseFloat(document.querySelector('#prod-price').value);
            const descuento = parseInt(document.querySelector('#prod-discount').value) || 0;
            const desc = document.querySelector('#prod-desc').value;
            const destacado = document.querySelector('#prod-featured').checked;

            let imagen = "fa-solid fa-box";
            if (categoria === "Laptop") imagen = "fa-solid fa-laptop";
            if (categoria === "Desktop") imagen = "fa-solid fa-computer";
            if (categoria === "Componentes") imagen = "fa-solid fa-microchip";
            if (categoria === "Accesorios") imagen = "fa-solid fa-keyboard";

            if (idEdicion) {
                const index = inventario.findIndex(p => p.id === idEdicion);
                if (index !== -1) {
                    inventario[index] = { id: idEdicion, titulo, categoria, desc, precio, descuento, destacado, stock, imagen };
                }
            } else {
                const nuevoId = Date.now().toString();
                inventario.push({ id: nuevoId, titulo, categoria, desc, precio, descuento, destacado, stock, imagen });
            }

            localStorage.setItem('techzone_inventory', JSON.stringify(inventario));
            resetearFormularioProducto();
            renderTablaInventario();
        });
    }

    if (btnCancelar) btnCancelar.addEventListener('click', resetearFormularioProducto);

    function resetearFormularioProducto() {
        formProducto.reset();
        document.querySelector('#prod-id').value = '';
        formTitle.innerHTML = `<i class="fa-solid fa-box-open"></i> Gestor de Productos`;
        btnCancelar.style.display = 'none';
    }

    window.eliminarCategoriaAdmin = (index) => {
        if (confirm(`¿Eliminar categoría "${categorias[index]}"?`)) {
            categorias.splice(index, 1);
            actualizarInterfazCategorias();
        }
    };

    window.cargarProductoParaEditar = (id) => {
        const prod = inventario.find(p => p.id === id);
        if (!prod) return;

        document.querySelector('#prod-id').value = prod.id;
        document.querySelector('#prod-title').value = prod.titulo;
        document.querySelector('#prod-cat').value = prod.categoria;
        document.querySelector('#prod-stock').value = prod.stock ? "true" : "false";
        document.querySelector('#prod-price').value = prod.precio;
        document.querySelector('#prod-discount').value = prod.descuento;
        document.querySelector('#prod-desc').value = prod.desc;
        document.querySelector('#prod-featured').checked = prod.destacado;

        formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Modificando Artículo`;
        btnCancelar.style.display = 'inline-block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.eliminarProductoAdmin = (id) => {
        if (confirm('¿Eliminar definitivamente este producto del catálogo?')) {
            inventario = inventario.filter(p => p.id !== id);
            localStorage.setItem('techzone_inventory', JSON.stringify(inventario));
            renderTablaInventario();
        }
    };

    actualizarInterfazCategorias();
    renderTablaInventario();
}

/* ==========================================================================
   6. MÓDULOS DE SOPORTE GENERAL (CARRITO / DETALLE / CONFIGURADOR)
   ========================================================================== */
function actualizarContadorCarrito() {
    const badges = document.querySelectorAll('.cart-badge');
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    badges.forEach(b => b.textContent = totalItems);
}

function guardarCarrito() {
    localStorage.setItem('techzone_cart', JSON.stringify(carrito));
    actualizarContadorCarrito();
}

// Se mapea globalmente para asegurar compatibilidad con llamadas inline desde el carrusel
window.añadirAlCarrito = (id, titulo, precio, imagenIcono, cantidad = 1) => {
    const existente = carrito.find(item => item.id === id);
    if (existente) {
        existente.cantidad += cantidad;
    } else {
        carrito.push({ id, titulo, precio, imagen: imagenIcono || "fa-solid fa-box", cantidad });
    }
    guardarCarrito();
    alert(`¡"${titulo}" añadido al carrito!`);
};

function inicializarDetalleProducto() {
    const btnMas = document.querySelector('.qty-btn:nth-child(3)');
    const btnMenos = document.querySelector('.qty-btn:nth-child(1)');
    const inputCantidad = document.querySelector('.qty-input');
    const btnAñadirLarge = document.querySelector('.btn-add-large');

    if (btnMas && btnMenos && inputCantidad) {
        btnMas.addEventListener('click', () => inputCantidad.value = parseInt(inputCantidad.value) + 1);
        btnMenos.addEventListener('click', () => { if (inputCantidad.value > 1) inputCantidad.value = parseInt(inputCantidad.value) - 1; });
    }
    if (btnAñadirLarge) {
        btnAñadirLarge.addEventListener('click', () => {
            const titulo = document.querySelector('.detail-title').textContent;
            const precioTexto = document.querySelector('.detail-price-box .current-price').textContent;
            const precio = parseFloat(precioTexto.replace(/[^0-9.]/g, ''));
            const cant = parseInt(inputCantidad.value || 1);
            window.añadirAlCarrito(titulo.toLowerCase().replace(/\s+/g, '-'), titulo, precio, 'fa-solid fa-laptop', cant);
        });
    }
}

function renderizarCarrito() {
    const contenedor = document.querySelector('.cart-items-list');
    const aside = document.querySelector('.filters-sidebar');
    if (!contenedor) return;

    if (carrito.length === 0) {
        contenedor.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-secondary);"><i class="fa-solid fa-folder-open" style="font-size:3rem; margin-bottom:15px;"></i><p>Carrito vacío.</p></div>`;
        if (aside) aside.style.display = 'none';
        return;
    }

    if (aside) aside.style.display = 'block';
    contenedor.innerHTML = '';
    let subtotal = 0;

    carrito.forEach((item, index) => {
        subtotal += item.precio * item.cantidad;
        contenedor.insertAdjacentHTML('beforeend', `
            <div class="product-card" style="flex-direction: row; padding: 15px; align-items: center; gap: 20px;">
                <div class="product-image" style="height:60px; width:60px; font-size:1.5rem;"><i class="${item.imagen}"></i></div>
                <div style="flex-grow:1;">
                    <h3 style="margin:0; font-size:1rem;">${item.titulo}</h3>
                    <p style="font-size:0.8rem; color:var(--text-secondary);">Q${item.precio.toLocaleString('es-GT')}</p>
                </div>
                <div class="quantity-selector">
                    <button class="qty-btn" onclick="cambiarCantidad(${index}, -1)">-</button>
                    <input type="number" value="${item.cantidad}" class="qty-input" readonly>
                    <button class="qty-btn" onclick="cambiarCantidad(${index}, 1)">+</button>
                </div>
                <p class="current-price" style="font-size:1.1rem; margin:0;">Q${(item.precio * item.cantidad).toLocaleString('es-GT')}</p>
                <button onclick="eliminarDelCarrito(${index})" style="background:#ef4444; color:white; border:none; padding:8px; border-radius:6px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
            </div>
        `);
    });

    const subText = document.querySelector('.filters-sidebar .filter-box:nth-child(2) div span:nth-child(2)');
    const totText = document.querySelector('.filters-sidebar .filter-box:nth-child(3) .gradient-text');
    if (subText) subText.textContent = `Q${subtotal.toLocaleString('es-GT')}.00`;
    if (totText) totText.textContent = `Q${subtotal.toLocaleString('es-GT')}.00`;
}

window.cambiarCantidad = (index, cambio) => {
    carrito[index].cantidad += cambio;
    if (carrito[index].cantidad < 1) window.eliminarDelCarrito(index);
    else { guardarCarrito(); renderizarCarrito(); }
};

window.eliminarDelCarrito = (index) => {
    carrito.splice(index, 1);
    guardarCarrito();
    renderizarCarrito();
};

function inicializarConfiguradorPC() {
    const btns = document.querySelectorAll('.catalog-content .btn-secondary');
    btns.forEach((btn, idx) => {
        btn.addEventListener('click', function() {
            const card = this.closest('.product-card');
            const p = card.querySelector('p');
            if (this.textContent.includes('Elegir')) {
                let comp = idx === 0 ? "AMD Ryzen 5 5600X" : idx === 1 ? "ASUS Prime B550M" : "Corsair 16GB RAM";
                let precio = idx === 0 ? 1650 : idx === 1 ? 950 : 450;
                p.textContent = `${comp} (+Q${precio})`;
                p.style.color = "var(--accent-cyan)";
                this.textContent = "Remover";
                this.style.color = "#ef4444"; this.style.borderColor = "#ef4444";
            } else {
                p.textContent = "No seleccionado"; p.style.color = "var(--text-secondary)";
                this.textContent = idx === 0 ? "Elegir CPU" : idx === 1 ? "Elegir Placa" : "Elegir RAM";
                this.style.color = "var(--text-primary)"; this.style.borderColor = "var(--border-color)";
            }
            calcularPresupuestoPC();
        });
    });
}

function calcularPresupuestoPC() {
    let total = 0, count = 0;
    document.querySelectorAll('.catalog-content .product-card p').forEach(p => {
        if (p.textContent.includes('+Q')) {
            total += parseFloat(p.textContent.match(/\+Q(\d+)/)[1]);
            count++;
        }
    });
    const prc = document.querySelector('.filters-sidebar .price');
    const item = document.querySelector('.filters-sidebar .filter-box p span');
    const btn = document.querySelector('.filters-sidebar .btn-primary');
    if (prc) prc.textContent = `Q${total.toLocaleString('es-GT')}.00`;
    if (item) item.textContent = `${count} / 3`;
    if (btn) { btn.disabled = count === 0; btn.style.opacity = count > 0 ? "1" : "0.5"; btn.style.cursor = count > 0 ? "pointer" : "not-allowed"; }
}