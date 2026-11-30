
import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
    history: createWebHistory(),

    routes: [
        {
            path: "/",
            name: "home",
            component: () => import("../components/tienda.vue")
        },
        {
            path: "/login",
            name: "login",
            component: () => import("../components/login.vue")
        },
        {
            path: "/datosReferenciados",
            name: "datosReferenciados",
            component: () => import("../components/datosReferenciados.vue")
        },
        {
            path: "/datosreferenciados2",
            name: "datosreferenciados2",
            component: () => import("../components/datosreferenciados2.vue")
        },
        {
            path: "/registroTaller",
            name: "registroTaller",
            component: () => import("../components/RegistroTaller.vue")
        },
        {
            path: "/tarjeta",
            name: "tarjeta",
            component: () => import("../components/tarjeta.vue")
        },
        {
            path: "/producto",
            name: "producto",
            component: () => import("../components/producto.vue")
        },
        {
            path: "/examen",
            name: "examen",
            component: () => import("../components/examen.vue")
        },
        {
            path: "/registroSesion",
            name: "registroSesion",
            component: () => import("../components/registroSesion.vue")
        },
        {
            path: "/navBar",
            name: "navBar",
            component: () => import("../components/navBar.vue")
        },
        {
            path: "/tienda",
            name: "tienda",
            component: () => import("../components/tienda.vue")
        },
        {
            path: '/blackjack',
            name: 'blackjack',
            component: () => import('../components/Blackjack.vue')
        }
    ]
});

export default router;
