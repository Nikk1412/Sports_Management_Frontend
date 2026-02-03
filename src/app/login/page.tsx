"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trophy } from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "../context/session-context";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useSession();

  const handleLogin = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Ngrok-Skip-Browser-Warning": "true",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        toast.error("Invalid credentials");
        return;
      }

      const data = await res.json();
      login(username, data.session_id);
      toast.success("Login successful!");
      router.push("/matches");
    } catch (err) {
      toast.error("Something went wrong");
      console.error(err);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-white px-4">
      <Card className="w-full max-w-md shadow-lg border border-gray-200">
        <CardHeader className="flex flex-col items-center">
          <div className="p-3 rounded-full bg-blue-100 mb-3">
            <Trophy className="w-8 h-8 text-yellow-500" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Sports Admin Login
          </CardTitle>
          <p className="text-sm text-gray-500">Access your match dashboard</p>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
          />
          <Input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
          />

          <Button
            onClick={handleLogin}
            className="w-full py-2 text-lg font-semibold bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-md transition-all cursor-pointer"
          >
            Login
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
