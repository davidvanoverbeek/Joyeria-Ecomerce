import { Injectable, signal } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class TranslationService {
    currentLang = signal<'es' | 'en'>('es');

    private dictionaries: Record<'es' | 'en', Record<string, string>> = {
        es: {
            // Header & Nav
            'nav.home': 'Inicio',
            'nav.collections': 'Colecciones',
            'nav.adminJewels': 'Gestionar Joyas',
            'nav.adminUsers': 'Gestionar Usuarios',
            
            // Admin Users
            'admin.usersTitle': 'Gestion de Usuarios',
            'admin.usersSubtitle': 'Panel de Control',
            'btn.makeAdmin': 'Hace Admin',
            'btn.makeUser': 'Hacer User',
            'label.registered': 'Registrado',
            
            // Admin Jewels
            'admin.jewelsTitle': 'Gestion de Joyas',
            'admin.jewelsSubtitle': 'Catalogo de Exclusivas',
            'jewel.addBtn': '+ Registrar Nueva Joya',

            // Common Actions
            'btn.edit': 'Editar',
            'btn.delete': 'Eliminar',
            'btn.save': 'Guardar',
            'btn.cancel': 'Cancelar',

            // Home
            'home.catalogBtn': 'Ver Catalogo',
            'home.discover': 'Descubrir',
            'home.categoriesSubtitle': 'Categorias Principales',
            'home.categoriesTitle': 'Nuestras Creaciones',
            'home.explore': 'Explorar',
            'footer.brand': 'Alta Joyeria de Lujo',
            'footer.contactTitle': 'Contacto',

            // Catalog
            'catalog.title': 'Coleccion de Alta Joyeria',
            'catalog.subtitle': 'Piezas exclusivas diseñadas para brillar en tus momentos mas especiales.',
            'catalog.searchPlaceholder': 'Buscar Joya...',
            'catalog.masxPrice': 'Precio máximo:',
            'catalog.loading': 'Recuperando piezas exclusivas de la cámara acorazada...',
            'catalog.noResults': 'No se encontraron piezas exclusivas que coincidad con los criterios de busqueda.',
            'btn.viewDetails': 'Ver Detalles',
            'pagination.page': 'Página',
            'pagination.of': 'de',
            'pagination.prev': 'Anterior',
            'pagination.next': 'Siguiente'
        },
        en: {
            // Header & Nav
            'nav.home': 'Home',
            'nav.collections': 'Collections',
            'nav.adminJewels': 'Manage Jewels',
            'nav.adminUsers': 'Manage Users',
            
            // Admin Users
            'admin.usersTitle': 'Users Management',
            'admin.usersSubtitle': 'Control Panel',
            'btn.makeAdmin': 'Make Admin',
            'btn.makeUser': 'Make User',
            'label.registered': 'Registered',
            
            // Admin Jewels
            'admin.jewelsTitle': 'Jewels Management',
            'admin.jewelsSubtitle': 'Exclusive Catalog',
            'jewel.addBtn': '+ Register New Jewel',

            // Common Actions
            'btn.edit': 'Edit',
            'btn.delete': 'Delete',
            'btn.save': 'Save',
            'btn.cancel': 'Cancel',

            // Home
            'home.catalogBtn': 'View Catalog',
            'home.discover': 'Discover',
            'home.categoriesSubtitle': 'Main Categories',
            'home.categoriesTitle': 'Our Creations',
            'home.explore': 'Explore',
            'footer.brand': 'Fine Luxury Jewelry',
            'footer.contactTitle': 'Contact',

            // Catalog
            'catalog.title': 'Fine Jewelry Collection',
            'catalog.subtitle': 'Exclusive pieces designed to shine in your most special moments.',
            'catalog.searchPlaceholder': 'Search Jewels...',
            'catalog.masxPrice': 'Max price:',
            'catalog.loading': 'Retrieving exclusive pieces fron the vault...',
            'catalog.noResults': 'No exclusive pieces found matching your search criteria.',
            'btn.viewDetails': 'View Details',
            'pagination.page': 'Page',
            'pagination.of': 'of',
            'pagination.prev': 'Previous',
            'pagination.next': 'Next'
        }
    };

    toggleLanguage(): void {
        const nextLang = this.currentLang() === 'es' ? 'en' : 'es';
        this.currentLang.set(nextLang);
    }

    translate(key:string): string {
        return this.dictionaries[this.currentLang()][key] || key;
    }
}