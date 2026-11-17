import { Injectable, signal } from "@angular/core";
import { zip } from "rxjs";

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
            'nav.logIn': 'Entrar',
            'nav.register': 'Registrarse',
            'nav.greeting': 'Hola',
            'nav.logOut': 'Cerrar Sesión',

            // Admin Users
            'admin.usersTitle': 'Gestion de Usuarios',
            'admin.usersSubtitle': 'Panel de Control',
            'btn.makeAdmin': 'Hacer Admin',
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
            'catalog.all': 'Todas',
            'catalog.resetFilters': 'Resetear Filtros',
            'catalog.title': 'Coleccion de Alta Joyeria',
            'catalog.subtitle': 'Piezas exclusivas diseñadas para brillar en tus momentos mas especiales.',
            'catalog.searchPlaceholder': 'Buscar Joya...',
            'catalog.maxPrice': 'Precio máximo:',
            'catalog.loading': 'Recuperando piezas exclusivas de la cámara acorazada...',
            'catalog.noResults': 'No se encontraron piezas exclusivas que coincidad con los criterios de busqueda.',
            'btn.viewDetails': 'Ver Detalles',
            'pagination.page': 'Página',
            'pagination.of': 'de',
            'pagination.prev': 'Anterior',
            'pagination.next': 'Siguiente',

            // Jewel Detail
            'detail.back': '← Volver al Catálogo',
            'detail.searchTitle': 'Descripción de la pieza',
            'detail.noDesc': 'Sin descripcion disponible',
            'detail.inStock': '✓ Disponible',
            'detail.units': 'unidades',
            'detail.outOfStock': '✕ Agotado temporalmente',
            'detail.addToCart': 'añadir a la Cesta de Compra',
            'detail.loading': 'Cargando los detalles deesta pieza exclusiva...',

            // Cart
            'cart.title': 'Tu Cesta de Alta Joyeria',
            'cart.removeBtn': 'Eliminar pieza',
            'cart.summaryTitle': 'Resumen del Pedido',
            'cart.itemsAdded': 'Piezas añadidas:',
            'cart.shipping': 'Gastos de envio asegurado:',
            'cart.free': 'Gratuito',
            'cart.total': 'Total estimado:',
            'cart.checkoutBtn': 'Proceder al Pago Seguro',
            'cart.continue': '← Seguir Explorando Colecciones',
            'cart.emptyTitle': 'Tu cesta esta vacia',
            'cart.emptySubtitle': 'Descubre nuestras piezas exclusivas y encuentrael diseño perfecto para ti.',
            'cart.shopBtn': 'Explorar Catálogo',

            // Signup
            'signup.title': 'Crear Cuenta',
            'signup.subtitle': 'Registrate para gestionar tus pedidos de Joyeria Fina',
            'signup.name': 'Nombre',
            'signup.namePlaceholder': 'Ej: Antonio Mateo',
            'signup.nameRequired': 'El nombre es obligatorio.',
            'signup.nameMinLength': 'Debe tener al menos 3 caracteres.',
            'signup.surname': 'Apellidos',
            'signup.surnamePlaceholder': 'Ej: Garcia López',
            'signup.email': 'Correo Electrónico',
            'signup.emailPlaceholder': 'ejemplo@joyeria.com',
            'signup.emailRequired': 'El correo es obligatorio.',
            'signup.emailInvalid': 'Introduce un correo válido.',
            'signup.password': 'Contraseña',
            'signup.passwordPlaceholder': 'Mínimo 8 caracteres',
            'signup.passwordRequired': 'La contraseña es obligatoria.',
            'signup.passwordMinLength': 'La contraseña debe tener al menos 8 caracteres.',
            'signup.country': 'País',
            'signup.selectCountry': 'Selecciona tu país',
            'signup.countryRequired': 'El país es obligatorio.',
            'signup.community': 'Comunidad Autonoma',
            'signup.selectCountryFirst': 'Selecciona primero el país',
            'signup.selectCommunity': 'Selecciona tu comunidad autónoma',
            'signup.communityRequired': 'La comunidad autónoma es obligatoria.',
            'signup.province': 'Provincia',
            'signip.selectCommunityFirst': 'Selecciona primero una comunidad autónoma',
            'signup.selectProvince': 'Selecciona tu provincia',
            'signup.provinceRequired': 'La provincia es obligatoria.',
            'signup.submitBtn': 'Registrate',
            'signup.hasAccount': '¿Ya tienes cuenta?',
            'signup.loginLink': 'Inicia sesión aqui',

            // Login
            'login.title': 'Acceso Clientes',
            'login.subtitle': 'Gestiona tus pedidos de joyería fina',
            'login.email': 'Correo Electrónico',
            'login.emailPlaceholder': 'ejemplo@joyeria.com',
            'login.emailrequired': 'El correo es obligatorio.',
            'login.emailInvalid': 'Introduce un correo valido.',
            'login.password': 'Contraseña',
            'login.passwordRequired': 'La contraseña es obligatoria.',
            'login.submitBtn': 'Iniciar Sesión',
            'login.noAccount': '¿No tienes cuenta?',
            'login.signupLink': 'Registrate aquí',

            // Checkout
            'checkout.subtitle': 'Pasarela Segura',
            'checkout.title': 'Simulacion de Pago - Dayla Jewels',
            'checkout.totalLabel': 'Total a pagar',
            'checkout.holderPlaceholder': 'NOMBRE TITULAR',
            'checkout.cardNumberLabel': 'Número de Tarjeta (Usa cualq. o termina en 0000 para simular error)',
            'checkout.cardNumberPlaceholder': '1234 5678 9012 3456',
            'checkout.cardNumberRequired': 'El numero de la tarjeta es obligatorio.',
            'checkout.cardNumberInvalid': 'Introduce los 16 digitos de la tarjeta',
            'checkout.cardHolderLabel': 'Titular de la Tarjeta',
            'checkout.cardHolderPlaceholder': 'Nombre y apellidos',
            'checkout.cardHolderRequired': 'El titular es obligatorio.',
            'checkout.expiryLabel': 'Caducidad',
            'checkout.espiryPlaceholder': 'MM/AA',
            'checkout.expiryRequired': 'Campo obligatorio.',
            'checkout.expiryInvalid': 'Formato MM/AA invalido.',
            'checkout.cvvLabel': 'CVV',
            'checkout.cvvPlaceholder': '123',
            'checkout.cvvRequired': 'Obligatorio.',
            'checkout.cvvInvalid': '3-4 digitos.',
            'checkout.processing': 'Procesando pago seguro...',
            'checkout.payButton': 'Pagar',
        },
        en: {
            // Header & Nav
            'nav.home': 'Home',
            'nav.collections': 'Collections',
            'nav.adminJewels': 'Manage Jewels',
            'nav.adminUsers': 'Manage Users',
            'nav.logIn': 'Sign In',
            'nav.register': 'Sign Up',
            'nav.greeting': 'Hello',
            'nav.logOut': 'Log Out',
            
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
            'catalog.all': 'All',
            'catalog.resetFilters': 'Reset Filters',
            'catalog.title': 'Fine Jewelry Collection',
            'catalog.subtitle': 'Exclusive pieces designed to shine in your most special moments.',
            'catalog.searchPlaceholder': 'Search Jewels...',
            'catalog.maxPrice': 'Max price:',
            'catalog.loading': 'Retrieving exclusive pieces fron the vault...',
            'catalog.noResults': 'No exclusive pieces found matching your search criteria.',
            'btn.viewDetails': 'View Details',
            'pagination.page': 'Page',
            'pagination.of': 'of',
            'pagination.prev': 'Previous',
            'pagination.next': 'Next',

            // Jewel Detail
            'detail.back': '← Back to Catalog',
            'detail.searchTitle': 'Piece Description',
            'detail.noDesc': 'No description available',
            'detail.inStock': '✓ Available',
            'detail.units': 'units',
            'detail.outOfStock': '✕ Temporarily out of stock',
            'detail.addToCart': 'Add to Shopping Cart',
            'detail.loading': 'Loading details for this exclusive piece...',

            // Cart
            'cart.title': 'Your Fine Jewelrty Cart',
            'cart.removeBtn': 'Remove piece',
            'cart.summaryTitle': 'Order Summary',
            'cart.itemsAdded': 'Items added:',
            'cart.shipping': 'Insured shipping fees:',
            'cart.free': 'Free',
            'cart.total': 'Estimated total:',
            'cart.checkoutBtn': 'Proceed to Secure Checkout',
            'cart.continue': '← Keep Exploring Collections',
            'cart.emptyTitle': 'Your cart is empty',
            'cart.emptySubtitle': 'Discover our exclusive pieces and find the perfect design for you.',
            'cart.shopBtn': 'Explore Catalog',

            // Signup
            'signup.title': 'Create Account',
            'signup.subtitle': 'Sign up to manage your Fine Jewelry orders',
            'signup.name': 'Name',
            'signup.namePlaceholder': 'Ex: John Doe',
            'signup.nameRequired': 'First name is required.',
            'signup.nameMinLength': 'Must be at leat 3 characters long.',
            'signup.surname': 'Last name',
            'signup.surnamePlaceholder': 'Ex: Smith',
            'signup.email': 'Email Address',
            'signup.emailPlaceholder': 'example@jewelry.com',
            'signup.emailRequired': 'Email is required.',
            'signup.emailInvalid': 'Enter a valid email address.',
            'signup.password': 'Password',
            'signup.passwordPlaceholder': 'Minimum 8 characters',
            'signup.passwordRequired': 'Password is required.',
            'signup.passwordMinLength': 'Password must be at least 8 characters long.',
            'signup.country': 'Country',
            'signup.selectCountry': 'Select your country',
            'signup.countryRequired': 'Country is required.',
            'signup.community': 'Autonomus Community / State',
            'signup.selectCountryFirst': 'Select a country first',
            'signup.selectCommunity': 'Select your community',
            'signup.communityRequired': 'Community is required.',
            'signup.province': 'Province / Region',
            'signup.selectCommunityFirst': 'Select a community first',
            'signup.selectProvince': 'Select your province',
            'signup.provinceRequired': 'Province is required.',
            'signup.submitBtn': 'Sign up',
            'signup.hasAccount': 'Already have and account?',
            'signup.loginLink': 'Sign in here',

            // Login
            'login.title': 'Customer Login',
            'login.subtitle': 'Manage your fine jewelry orders',
            'login.email': 'Email Address',
            'login.emailPlaceholder': 'example@jewelry.com',
            'login.emailrequired': 'Email is required.',
            'login.emailInvalid': 'Enter a valid email address.',
            'login.password': 'Password',
            'login.passwordRequired': 'Password is required.',
            'login.submitBtn': 'Sign In',
            'login.noAccount': "Don't have an account?",
            'login.signupLink': 'Sign up here',

            // Checkout
            'checkout.subtitle': 'Secure Checkout',
            'checkout.title': 'Payment Simulation - Dayla Jewels',
            'checkout.totalLabel': 'Total due',
            'checkout.holderPlaceholder': 'CARDHOLDER NAME',
            'checkout.cardNumberLabel': 'Card Number (Usae any or end in 0000 to simulate error)',
            'checkout.cardNumberPlaceholder': '1234 5678 9012 3456',
            'checkout.cardNumberRequired': 'Card number is required.',
            'checkout.cardNumberInvalid': 'Enter all 16 digits of the card.',
            'checkout.cardHolderLabel': 'Cardholder Name',
            'checkout.cardHolderPlacehorder': 'Full Name',
            'checkout.cardHolderRequired': 'Cardholder name is required.',
            'checkout.expiryLabel': 'Expiry Date',
            'checkout.expiryPlaceholder': 'MM/YY',
            'checkout.expiryRequired': 'Expiry date is required.',
            'checkout.expiryInvalid': 'Invalid MM/YY format..',
            'checkout.cvvLabel': 'CVV',
            'checkout.cvvRequired': 'CVV is required.',
            'checkout.cvvInvalid': '3-4 digits required.',
            'checkout.processing': 'Processing secure payment...',
            'checkout.payButton': 'Pay',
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