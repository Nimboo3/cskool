"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import {usePathname, useRouter} from 'next/navigation';
import {
    Home,
    User,
    Menu,
    X,
    ChevronDown,
    LogOut,
    Key,
    Building2,
    GraduationCap,
    BookOpen,
    ArrowLeft,
    type LucideIcon,
} from 'lucide-react';
import { useGlobal } from "@/lib/context/GlobalContext";
import { createSPASassClient } from "@/lib/supabase/client";
import { cn } from '@/lib/utils';

// Type definitions
interface SubNavItem {
    name: string;
    href: string;
    exact?: boolean;
}

interface NavItem {
    name: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
    subItems?: SubNavItem[];
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isUserDropdownOpen, setUserDropdownOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    const { user } = useGlobal();

    const handleLogout = async () => {
        try {
            const client = await createSPASassClient();
            await client.logout();
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };
    
    const handleChangePassword = async () => {
        router.push('/app/user-settings')
    };

    const getInitials = (email: string) => {
        const parts = email.split('@')[0].split(/[._-]/);
        return parts.length > 1
            ? (parts[0][0] + parts[1][0]).toUpperCase()
            : parts[0].slice(0, 2).toUpperCase();
    };

    const productName = process.env.NEXT_PUBLIC_PRODUCTNAME;

    // Base navigation (always visible)
    const baseNavigation: NavItem[] = [
        { name: 'Dashboard', href: '/app', icon: Home, exact: true },
        { name: 'User Settings', href: '/app/user-settings', icon: User },
    ];

    // Role-specific navigation
    const superadminNav: NavItem[] = [
        { 
            name: 'Superadmin', 
            href: '/app/superadmin/schools', 
            icon: Building2,
            subItems: [
                { name: 'Schools', href: '/app/superadmin/schools' },
                { name: 'Academic Years', href: '/app/superadmin/academic-years' },
                { name: 'Users', href: '/app/superadmin/users' },
            ]
        },
    ];

    const schoolAdminNav: NavItem[] = [
        { 
            name: 'School Admin', 
            href: '/app/school-admin/academic-years', 
            icon: GraduationCap,
            subItems: [
                { name: 'Academic Years', href: '/app/school-admin/academic-years' },
                { name: 'Classes', href: '/app/school-admin/classes' },
                { name: 'Sections', href: '/app/school-admin/sections' },
                { name: 'Subjects', href: '/app/school-admin/subjects' },
                { name: 'Class Subjects', href: '/app/school-admin/class-subjects' },
                { name: 'Assign Teachers', href: '/app/school-admin/assign-teachers' },
            ]
        },
    ];

    const teacherNav: NavItem[] = [
        { 
            name: 'Teacher', 
            href: '/app/teacher/attendance', 
            icon: BookOpen,
            subItems: [
                { name: 'Attendance', href: '/app/teacher/attendance' },
                { name: 'Grades', href: '/app/teacher/grades' },
            ]
        },
    ];

    // Combine navigation based on role
    let roleSpecificNav: NavItem[] = [];
    const userRole = user?.role;
    if (userRole === 'superadmin') {
        roleSpecificNav = superadminNav;
    } else if (userRole === 'school_admin') {
        roleSpecificNav = schoolAdminNav;
    } else if (userRole === 'teacher') {
        roleSpecificNav = teacherNav;
    }

    const navigation: NavItem[] = [...baseNavigation, ...roleSpecificNav];

    // Check if we're in a subsection and need a back button
    const getParentRoute = (): { parent: NavItem; current: SubNavItem } | null => {
        for (const item of navigation) {
            if (item.subItems) {
                const matchingSubItem = item.subItems.find((sub: SubNavItem) => 
                    sub.exact ? pathname === sub.href : pathname.startsWith(sub.href)
                );
                if (matchingSubItem && pathname !== item.href) {
                    return { parent: item, current: matchingSubItem };
                }
            }
        }
        return null;
    };

    const parentRoute = getParentRoute();
    const showBackButton = parentRoute && pathname !== parentRoute.parent.href;

    const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50/50 via-pink-50/30 to-amber-50/30">
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-secondary-900/50 backdrop-blur-sm z-20 lg:hidden transition-opacity duration-300"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar */}
            <div className={cn(
                "fixed inset-y-0 left-0 w-72 bg-white border-r border-purple-200/50 shadow-2xl transform transition-all duration-300 ease-in-out z-30",
                isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            )}>
                <div className="h-16 flex items-center justify-between px-6 border-b border-purple-100/50 bg-gradient-to-r from-purple-50/50 via-pink-50/30 to-white">
                    <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        {productName}
                    </span>
                    <button
                        onClick={toggleSidebar}
                        className="lg:hidden p-2 rounded-lg text-secondary-500 hover:text-purple-700 hover:bg-purple-100 transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="mt-6 px-4 space-y-2">
                    {navigation.map((item: NavItem) => {
                        const isActive = item.exact 
                            ? pathname === item.href
                            : pathname.startsWith(item.href);
                        
                        const hasSubItems = item.subItems && item.subItems.length > 0;
                        
                        return (
                            <div key={item.name}>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        "group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                                        isActive
                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                                            : 'text-secondary-700 hover:bg-purple-50 hover:text-secondary-900'
                                    )}
                                >
                                    <item.icon
                                        className={cn(
                                            "mr-3 h-5 w-5 transition-transform duration-200 group-hover:scale-110",
                                            isActive ? 'text-white' : 'text-secondary-400 group-hover:text-purple-600'
                                        )}
                                    />
                                    <span className="flex-1">{item.name}</span>
                                    {isActive && (
                                        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                    )}
                                </Link>
                                
                                {/* Sub-items */}
                                {hasSubItems && isActive && (
                                    <div className="mt-2 ml-4 pl-4 border-l-2 border-purple-200 space-y-1">
                                        {item.subItems!.map((subItem: SubNavItem) => {
                                            const isSubActive = subItem.exact
                                                ? pathname === subItem.href
                                                : pathname.startsWith(subItem.href);
                                            
                                            return (
                                                <Link
                                                    key={subItem.href}
                                                    href={subItem.href}
                                                    className={cn(
                                                        "block px-4 py-2.5 text-sm rounded-lg transition-all duration-150",
                                                        isSubActive
                                                            ? 'bg-purple-50 text-purple-700 font-semibold shadow-sm'
                                                            : 'text-secondary-600 hover:bg-purple-50/50 hover:text-secondary-900'
                                                    )}
                                                >
                                                    {subItem.name}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>
            </div>

            <div className="lg:pl-72">
                <div className="sticky top-0 z-10 flex items-center justify-between h-16 glass-effect border-b border-purple-200/50 shadow-sm px-6">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleSidebar}
                            className="lg:hidden p-2 rounded-lg text-secondary-500 hover:text-purple-700 hover:bg-purple-100 transition-colors"
                        >
                            <Menu className="h-5 w-5"/>
                        </button>

                        {/* Back Button */}
                        {showBackButton && parentRoute && (
                            <button
                                onClick={() => router.push(parentRoute.parent.href)}
                                className="flex items-center gap-2 px-3 py-2 text-sm text-secondary-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all duration-200 group"
                            >
                                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                                <span className="font-medium">Back to {parentRoute.parent.name}</span>
                            </button>
                        )}
                    </div>

                    <div className="relative ml-auto">
                        <button
                            onClick={() => setUserDropdownOpen(!isUserDropdownOpen)}
                            className="flex items-center space-x-3 px-4 py-2 text-sm text-secondary-700 hover:text-secondary-900 hover:bg-purple-50 rounded-xl transition-all duration-200"
                        >
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg ring-2 ring-purple-100">
                                <span className="text-white font-semibold text-sm">
                                    {user ? getInitials(user.email) : '??'}
                                </span>
                            </div>
                            <span className="font-medium hidden sm:block">{user?.email || 'Loading...'}</span>
                            <ChevronDown className={cn(
                                "h-4 w-4 transition-transform duration-200",
                                isUserDropdownOpen && "rotate-180"
                            )}/>
                        </button>

                        {isUserDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-purple-200/50 overflow-hidden animate-scale-in">
                                <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100">
                                    <p className="text-xs font-semibold text-secondary-600 uppercase tracking-wide">Signed in as</p>
                                    <p className="text-sm font-bold text-secondary-900 truncate mt-1">
                                        {user?.email}
                                    </p>
                                    {userRole && (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 ring-1 ring-inset ring-purple-600/20 mt-2">
                                            {userRole.replace('_', ' ')}
                                        </span>
                                    )}
                                </div>
                                <div className="py-2">
                                    <button
                                        onClick={() => {
                                            setUserDropdownOpen(false);
                                            handleChangePassword()
                                        }}
                                        className="w-full flex items-center px-4 py-3 text-sm text-secondary-700 hover:bg-purple-50 transition-colors group"
                                    >
                                        <Key className="mr-3 h-4 w-4 text-secondary-500 group-hover:text-purple-600 transition-colors"/>
                                        <span className="font-medium">Change Password</span>
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleLogout();
                                            setUserDropdownOpen(false);
                                        }}
                                        className="w-full flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors group"
                                    >
                                        <LogOut className="mr-3 h-4 w-4 text-red-500 group-hover:text-red-600 transition-colors"/>
                                        <span className="font-medium">Sign Out</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}