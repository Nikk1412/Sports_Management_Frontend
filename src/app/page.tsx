"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Calendar,
  History,
  PlayCircle,
  BarChart,
  Instagram,
} from "lucide-react";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-white text-gray-900">
      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center py-16 px-4 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <Image
          src="/sports-club-logo.jpg"
          alt="Satej Sports Club Logo"
          width={130}
          height={130}
          className="rounded-full shadow-lg mb-6 border-4 border-purple-500"
        />
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-wide text-gray-900">
          Satej Sports Club
        </h1>
        <p className="mt-3 text-lg text-purple-700 font-medium">
          Official Sports Club of DYPCOE, Akurdi
        </p>
        <p className="mt-4 max-w-2xl text-gray-700 text-base md:text-lg">
          Bringing together passion, teamwork, and competition through the{" "}
          <span className="font-bold text-purple-600">
            General Championship
          </span>{" "}
          — the ultimate 5-day intra-college sports battle where every moment
          counts!
        </p>
        <div className="mt-8 flex gap-4 flex-wrap justify-center">
          <Link href="/points-table">
            <Button className="bg-purple-500 hover:bg-purple-600 text-white rounded-xl shadow-lg px-6 py-3 text-base w-40 cursor-pointer">
              Points Table
            </Button>
          </Link>
          <Link href="/matches">
            <Button className="bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-lg px-6 py-3 text-base w-40 cursor-pointer">
              Live Matches
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-14 px-6 md:px-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-10 text-gray-900">
          Explore the Championship
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            {
              title: "Points Table",
              desc: "Track team rankings and overall scores in real-time.",
              icon: <BarChart className="w-10 h-10 text-purple-500 mb-4" />,
              link: "/points-table",
            },
            {
              title: "Match Schedule",
              desc: "Stay updated with all upcoming matches across sports.",
              icon: <Calendar className="w-10 h-10 text-blue-500 mb-4" />,
              link: "/matches",
            },
            {
              title: "Live Scores",
              desc: "Get live updates for football, cricket, basketball, and more.",
              icon: <PlayCircle className="w-10 h-10 text-green-500 mb-4" />,
              link: "/matches",
            },
            {
              title: "Match History",
              desc: "Dive into the stats & highlights of past matches.",
              icon: <History className="w-10 h-10 text-red-500 mb-4" />,
              link: "/points-table",
            },
            {
              title: "Past Championships",
              desc: "Relive the glory of previous General Championships.",
              icon: <Trophy className="w-10 h-10 text-yellow-500 mb-4" />,
              link: "/past-championships",
            },
          ].map((item, i) => (
            <Link key={i} href={item.link}>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 backdrop-blur-xl p-6 rounded-2xl shadow-lg cursor-pointer transition transform hover:scale-105 border border-gray-200">
                {item.icon}
                <h3 className="text-xl font-semibold text-gray-900">
                  {item.title}
                </h3>
                <p className="text-gray-600 mt-2">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section className="relative z-10 py-14 px-6 text-center bg-gradient-to-r from-purple-50 to-pink-50">
        <h2 className="text-3xl font-bold mb-4 text-gray-900">
          About Satej Sports Club
        </h2>
        <p className="max-w-3xl mx-auto text-gray-700 leading-relaxed">
          Satej Sports Club is the heart of sports at DYPCOE, Akurdi, Pune. We
          are dedicated to promoting sportsmanship, teamwork, and physical
          fitness among students. From high-energy tournaments to thrilling
          finals, our goal is to create unforgettable sports experiences for
          everyone.
        </p>
        <Link
          href="https://www.instagram.com/satej_sports_club/"
          target="_blank"
          className="inline-flex items-center gap-2 mt-6 bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full shadow-lg"
        >
          <Instagram className="w-5 h-5" /> Follow us on Instagram
        </Link>
      </section>

      {/* Call To Action */}
      <section className="relative z-10 text-center py-16 px-6 bg-white">
        <h2 className="text-3xl font-bold mb-4 text-gray-900">
          Be Part of the Action!
        </h2>
        <p className="text-gray-700 max-w-xl mx-auto">
          Whether you’re cheering from the stands or playing on the field, this
          app keeps you connected to every moment of the Championship.
        </p>
      </section>
    </div>
  );
}
