"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CarFront, ChevronDown, LogOut, Plus, User } from "lucide-react";

interface UserMenuProps {
  email: string;
}

export function UserMenu({ email }: UserMenuProps) {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const inicial = email.trim().charAt(0).toUpperCase() || "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E5E5EA] bg-white pl-1.5 pr-3 text-sm font-medium text-[#1D1D1F] shadow-sm transition hover:border-[#D1D1D6] hover:bg-[#FAFAFC] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
          aria-label="Menú de cuenta"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0071E3] text-xs font-semibold text-white">
            {inicial}
          </span>
          <span className="hidden max-w-[140px] truncate sm:inline">
            {email}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-[#6E6E73]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-60 rounded-2xl border-[#E5E5EA] bg-white p-1.5 shadow-lg"
      >
        <DropdownMenuLabel className="px-2.5 py-2">
          <div className="flex items-center gap-2 text-xs font-normal text-[#6E6E73]">
            <User className="h-3.5 w-3.5" />
            <span className="truncate">{email}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[#F2F2F7]" />
        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-2.5 py-2">
          <Link href="/publicar" className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#0071E3]" />
            <span>Publicar un auto</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-2.5 py-2">
          <Link href="/mis-autos" className="flex items-center gap-2">
            <CarFront className="h-4 w-4 text-[#0071E3]" />
            <span>Mis autos y solicitudes</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-[#F2F2F7]" />
        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer rounded-xl px-2.5 py-2 text-red-600 focus:bg-red-50 focus:text-red-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Cerrar sesión</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
