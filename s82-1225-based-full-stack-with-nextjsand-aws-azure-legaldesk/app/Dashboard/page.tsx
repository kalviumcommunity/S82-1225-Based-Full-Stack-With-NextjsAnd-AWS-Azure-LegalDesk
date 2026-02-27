"use client";

import StatsCards from "./components/StatsCards";
import Deadlines from "./components/Deadlines";
import RecentCases from "./components/RecentCases";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";

export default function DashboardPage() {
	const { user } = useAuth();
	const canCreate = user?.role === "admin" || user?.role === "partner";

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">
						Welcome back, {user?.name} 👋
					</h1>
					<p className="text-gray-500 mt-1">
						Here&apos;s an overview of your legal practice
					</p>
				</div>
				{canCreate && (
					<Link
						href="/Dashboard/cases/new"
						className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2"
					>
						<span className="text-lg">+</span> New Case
					</Link>
				)}
			</div>

			<StatsCards />

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Deadlines />
				<RecentCases />
			</div>
		</div>
	);
}