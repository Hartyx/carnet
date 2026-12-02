import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { StoreProvider } from "./context/StoreContext";
import { PublicLayout } from "./components/public/PublicLayout";
import { ProtectedAdminLayout } from "./components/admin/ProtectedAdminLayout";
import { ProtectedSuperAdminLayout } from "./components/admin/ProtectedSuperAdminLayout";
import {
  ADMIN_BASE_PATH,
  ADMIN_ROUTES,
  SUPER_ADMIN_BASE_PATH,
  SUPER_ADMIN_ROUTES,
} from "./lib/routes";
import { HomePage } from "./pages/public/HomePage";
import { CataloguePage } from "./pages/public/CataloguePage";
import { ProductDetailPage } from "./pages/public/ProductDetailPage";
import { AboutPage } from "./pages/public/AboutPage";
import { ContactPage } from "./pages/public/ContactPage";
import { CartPage } from "./pages/public/CartPage";
import { PaymentPage } from "./pages/public/PaymentPage";
import { NotFoundPage } from "./pages/public/NotFoundPage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminRegisterPage } from "./pages/admin/AdminRegisterPage";
import { AdminForgotPasswordPage } from "./pages/admin/AdminForgotPasswordPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminProductFormPage } from "./pages/admin/AdminProductFormPage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";
import { SuperAdminLoginPage } from "./pages/admin/SuperAdminLoginPage";
import { SuperAdminApprovalsPage } from "./pages/admin/SuperAdminApprovalsPage";
import { SuperAdminDescriptionsPage } from "./pages/admin/SuperAdminDescriptionsPage";
import { SuperAdminHistoryPage } from "./pages/admin/SuperAdminHistoryPage";
import { SuperAdminTransactionsPage } from "./pages/admin/SuperAdminTransactionsPage";

export function App(): JSX.Element {
  return (
    <AuthProvider>
      <StoreProvider>
        <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Authentification Admin sur chemins privés obscurcis */}
            <Route path={ADMIN_ROUTES.login} element={<AdminLoginPage />} />
            <Route
              path={ADMIN_ROUTES.register}
              element={<AdminRegisterPage />}
            />
            <Route
              path={ADMIN_ROUTES.forgotPassword}
              element={<AdminForgotPasswordPage />}
            />

            {/* Espace Admin protégé (réservé aux comptes email vérifiés + approuvés) */}
            <Route path={ADMIN_BASE_PATH} element={<ProtectedAdminLayout />}>
              <Route
                index
                element={<Navigate to="tableau-de-bord" replace />}
              />
              <Route path="tableau-de-bord" element={<AdminDashboardPage />} />
              <Route path="creations" element={<AdminProductsPage />} />
              <Route
                path="creations/nouvelle"
                element={<AdminProductFormPage />}
              />
              <Route path="creations/:id" element={<AdminProductFormPage />} />
              <Route path="configuration" element={<AdminSettingsPage />} />
            </Route>

            {/* Portail Super Admin sur chemin privé distinct */}
            <Route
              path={SUPER_ADMIN_ROUTES.login}
              element={<SuperAdminLoginPage />}
            />
            <Route
              path={SUPER_ADMIN_BASE_PATH}
              element={<ProtectedSuperAdminLayout />}
            >
              <Route
                index
                element={<Navigate to="habilitations" replace />}
              />
              <Route
                path="habilitations"
                element={<SuperAdminApprovalsPage />}
              />
              <Route
                path="descriptions"
                element={<SuperAdminDescriptionsPage />}
              />
              <Route path="historique" element={<SuperAdminHistoryPage />} />
              <Route
                path="transactions"
                element={<SuperAdminTransactionsPage />}
              />
            </Route>

            {/* Routes publiques (+ 404 sur tout chemin inconnu comme /admin ou /login) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalogue" element={<CataloguePage />} />
              <Route path="/produit/:slug" element={<ProductDetailPage />} />
              <Route path="/a-propos" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/panier" element={<CartPage />} />
              <Route path="/paiement" element={<PaymentPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
        </CartProvider>
      </StoreProvider>
    </AuthProvider>
  );
}
