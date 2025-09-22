import React, { useEffect, useState } from "react";
import { withRouter } from "react-router-dom";
import { Button, Drawer, IconButton } from 'rsuite';
import { Menu } from '@rsuite/icons';
import AppConfig from "App.config";

import Filebrowser from "components/Filebrowser"
import Navbar from "./Navbar"

const Home = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Mobile Sidebar */}
            <Drawer
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                placement="left"
                size="xs"
            >
                <div className="p-4">
                    <Navbar />
                </div>
            </Drawer>

            {/* Desktop Sidebar */}
            <div className="hidden md:flex md:w-80 md:flex-col">
                <div className="flex flex-col flex-grow pt-5 overflow-y-auto bg-white border-r border-gray-200">
                    <div className="flex items-center flex-shrink-0 px-4">
                        <h1 className="text-xl font-semibold text-gray-900">S3 Audit</h1>
                    </div>
                    <div className="mt-5 flex-grow flex flex-col">
                        <Navbar />
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex flex-col flex-1 overflow-hidden">
                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
                    <IconButton
                        icon={<Menu />}
                        onClick={() => setSidebarOpen(true)}
                        appearance="subtle"
                    />
                    <h1 className="text-lg font-semibold text-gray-900">S3 Audit</h1>
                    <div className="w-8" /> {/* Spacer */}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden">
                    <Filebrowser />
                </div>
            </div>
        </div>
    );
};

export default withRouter(Home);
