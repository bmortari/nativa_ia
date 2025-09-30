// --- START OF FILE mosaiko.js ---

document.addEventListener('DOMContentLoaded', () => {
    
    // Lógica para expandir e recolher os submenus da barra lateral
    document.querySelectorAll('.has-submenu').forEach(item => {
        item.addEventListener('click', event => {
            event.preventDefault();
            const submenu = item.nextElementSibling;
            if (submenu && submenu.classList.contains('submenu')) {
                submenu.classList.toggle('expanded');
                item.querySelector('.submenu-arrow').classList.toggle('expanded');
            }
        });
    });

    // A lógica de carregamento dinâmico de páginas foi removida.
});
// --- END OF FILE mosaiko.js ---