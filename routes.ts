import { createBrowserRouter } from "react-router";
import Home from "./components/Home";
import PublishForm from "./components/PublishForm";
import Admin from "./components/Admin";
import Vehicles from "./components/Vehicles";
import CreateVehicle from "./components/CreateVehicle";
import PaymentSuccess from "./components/PaymentSuccess";
import PaymentFailed from "./components/PaymentFailed";
import PaymentPending from "./components/PaymentPending";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/publicar",
    Component: PublishForm,
  },
  {
    path: "/vehiculos",
    Component: Vehicles,
  },
  {
    path: "/admin",
    Component: Admin,
  },
  {
    path: "/admin/crear-vehiculo",
    Component: CreateVehicle,
  },
  {
    path: "/pago-exitoso",
    Component: PaymentSuccess,
  },
  {
    path: "/pago-fallido",
    Component: PaymentFailed,
  },
  {
    path: "/pago-pendiente",
    Component: PaymentPending,
  },
]);
