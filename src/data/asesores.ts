import kevinImg from "../images/kevin.jpg";
import jostinImg from "../images/jostin_final.jpg";
import eduardoImg from "../images/eduardo.jpeg";
import angelaImg from "../images/angela.jpg";

export type Servicio = "finanzas" | "parejas" | "inversiones";

export type Asesor = {
  slug: string; // coincide con el prefijo de los redirects (/kevin/finanzas)
  name: string;
  img?: ImageMetadata; // sin foto => se muestran las iniciales
  imgPosition?: string;
  accent: "yellow" | "red" | "blue" | "teal";
  servicios: Servicio[];
  disponible?: boolean | Servicio[]; // false => deshabilitado; lista => solo esos servicios
};

export const estaDisponible = (a: Asesor, servicio: Servicio) =>
  Array.isArray(a.disponible) ? a.disponible.includes(servicio) : a.disponible !== false;

// Precio por sesión, igual para todos los asesores. Inversiones también se puede en pareja.
export const PRECIO_INDIVIDUAL = 100000;
export const PRECIO_PAREJA = 120000;
// Adelanto para reservar el espacio (ver /reservas). Se rebaja del total.
export const RESERVA = 10000;
export const colones = (n: number) => `₡${n.toLocaleString("en-US")}`;

// Mismo orden y colores de borde que /equipo.
export const asesores: Asesor[] = [
  {
    slug: "kevin",
    name: "Kevin",
    img: kevinImg,
    accent: "yellow",
    servicios: ["finanzas", "parejas", "inversiones"],
    disponible: ["inversiones"],
  },
  {
    slug: "jostin",
    name: "Jostin",
    img: jostinImg,
    accent: "red",
    servicios: ["finanzas", "parejas", "inversiones"],
  },
  {
    slug: "eduardo",
    name: "Eduardo",
    img: eduardoImg,
    accent: "blue",
    servicios: ["finanzas", "parejas"],
  },
  {
    // TODO: agregar la descripción de Ángela en src/content/rediseno/equipo.html.
    slug: "angela",
    name: "Ángela",
    img: angelaImg,
    accent: "teal",
    servicios: ["finanzas", "inversiones"],
  },
];
