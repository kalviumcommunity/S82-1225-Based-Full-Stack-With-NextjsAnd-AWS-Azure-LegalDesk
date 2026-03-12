"use client";

import StatsCards from "./components/StatsCards";
import Deadlines from "./components/Deadlines";
import RecentCases from "./components/RecentCases";
import { useAuth } from "@/app/context/AuthContext";

export default function DashboardPage() {
	const { user } = useAuth();

	return (
		<div className="space-y-8">
			{/* Welcome */}
			<div>
				<h1 className="text-2xl font-bold text-oceanic-noir tracking-tight">
					Welcome back, {user?.name} 👋
				</h1>
				<p className="text-muted text-sm mt-1">
					Here&apos;s an overview of your legal practice
				</p>
			</div>

			{/* Stats */}
			<StatsCards />

			{/* Main Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Deadlines />
				<RecentCases />
			</div>
		</div>
	);
}