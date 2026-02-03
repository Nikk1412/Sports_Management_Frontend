"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/app/context/session-context";
import { User } from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const { isAdmin, username, logout } = useSession();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleLoginClick = () => {
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md text-gray-900 shadow-md border-b border-gray-200">
      <div className="container mx-auto flex justify-between items-center px-4 md:px-8 py-3">
        {/* Logo + Title */}
        <Link href="/" className="flex items-center gap-3 group">
          <Image
            src="/sports-club-logo.jpg"
            alt="Sports Club Logo"
            width={45}
            height={45}
            className="rounded-full border-2 border-purple-500 shadow-sm"
          />
          <h1 className="text-lg md:text-2xl font-bold tracking-wide group-hover:text-purple-600 transition-colors">
            Satej Sports Club
          </h1>
        </Link>

        {/* Right Side */}
        <div className="flex items-center">
          {!isAdmin ? (
            <>
              {/* Desktop: Show Button */}
              <Button
                className="hidden sm:flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500 px-8 py-3 text-lg rounded-lg shadow-md cursor-pointer transition-all duration-300 ease-in-out hover:from-purple-600 hover:to-pink-600 hover:shadow-lg"
                onClick={handleLoginClick}
              >
                Admin Login
              </Button>

              {/* Mobile: Show Avatar with User icon */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="sm:hidden cursor-pointer bg-purple-100 text-purple-700 shadow-md">
                    <AvatarFallback>
                      <User className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-white text-gray-900 rounded-lg shadow-xl border border-gray-200"
                >
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-purple-100"
                    onClick={handleLoginClick}
                  >
                    Admin Login
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer bg-purple-100 text-purple-700 font-bold shadow-md">
                  <AvatarFallback>
                    {username?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-white text-gray-900 rounded-lg shadow-xl border border-gray-200"
              >
                <DropdownMenuItem
                  className="cursor-pointer hover:bg-red-100"
                  onClick={handleLogout}
                >
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
