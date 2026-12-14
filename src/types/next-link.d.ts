/**
 * Next.js 15.5 sudah menyediakan `unstable_dynamicOnHover` pada runtime <Link>
 * (lihat node_modules/next/dist/client/app-dir/link.js) tetapi prop tersebut
 * belum diekspor di deklarasi tipe resminya. Augmentasi ini hanya menambah
 * deklarasi tipe; perilaku datang sepenuhnya dari Next.js.
 */
import "next/dist/client/link";

declare module "next/dist/client/link" {
  export interface LinkProps<RouteInferType = any> {
    /**
     * Naikkan prefetch menjadi RSC + data lengkap saat hover / sentuh pertama,
     * agar navigasi terasa instan. Hanya berlaku di production build.
     */
    unstable_dynamicOnHover?: boolean;
  }
}
