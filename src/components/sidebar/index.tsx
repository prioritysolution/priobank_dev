"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { MdOutlineClose } from "react-icons/md";
import { useSelector } from "react-redux";
import Link from "next/link";

import { useModalOpen } from "@/src/utils/ContextProvider";
import { cn } from "@/src/lib/utils";
import IconDisplay from "@/src/common/IconDisplay";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { Skeleton } from "@/src/components/ui/skeleton";

interface ChildLink {
  name: string;
  route: string;
  icon: string;
}

interface SidebarLink {
  menu_name: string;
  icon: string;
  route: string;
  children: ChildLink[];
}

interface SidebarProps {
  loading: boolean;
}

interface SidebarState {
  sidebarData: SidebarLink[];
}

interface RootState {
  sidebar: SidebarState;
}

const Sidebar: React.FC<SidebarProps> = ({ loading }) => {
  const { handleClose } = useModalOpen();
  const [expandedLink, setExpandedLink] = useState<string>("");
  const pathname = usePathname();
  const router = useRouter();

  const sidebarData: SidebarLink[] = useSelector(
    (state: RootState) => state?.sidebar?.sidebarData,
  );

  useEffect(() => {
    if (!sidebarData?.length) return;
    const activeParent = sidebarData.find((link) =>
      link.children?.some((child) => child.route === pathname),
    );
    if (activeParent) setExpandedLink(activeParent.menu_name);
  }, [pathname, sidebarData]);

  const handleExpandedLink = (title: string) => {
    setExpandedLink((prev) => (prev !== title ? title : ""));
  };

  const navigateTo = (route?: string) => {
    if (!route) return;
    router.push(route);
    handleClose();
  };

  return (
    <div className="flex h-full w-full flex-col bg-[#00264D]">
      {/* Logo header — matches navbar height */}
      <div className="relative flex h-16 min-h-16 max-h-16 shrink-0 items-center overflow-hidden border-b border-white/10 px-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold tracking-tight text-white italic sm:text-xl">
            PrioBank
            <span className="ml-1 text-xs font-medium not-italic text-white/40">
              1.0.1
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="z-10 ml-2 shrink-0 cursor-pointer rounded-md p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <MdOutlineClose className="text-xl" />
        </button>
      </div>

      {/* Scrollable nav */}
      <ScrollArea className="min-h-0 flex-1 [&>[data-orientation=vertical]]:w-1.5">
        <nav className="space-y-1 px-2 py-3">
          {loading || !sidebarData?.length
            ? Array.from({ length: 12 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-10 w-full rounded-lg bg-white/10"
                />
              ))
            : sidebarData.map((link, id) => {
                const hasChildren = !!(
                  link.children && link.children.length > 0
                );
                const isChildActive = hasChildren
                  ? link.children.some((c) => c.route === pathname)
                  : false;
                const isActive = link.route === pathname || isChildActive;
                const isExpanded = link.menu_name === expandedLink;

                return (
                  <div key={id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (hasChildren) {
                          handleExpandedLink(link.menu_name);
                        } else {
                          handleExpandedLink("");
                          navigateTo(link.route);
                        }
                      }}
                      className={cn(
                        "group flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-[#14B8A6] text-white shadow-sm"
                          : "border border-white/20 text-white/85 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="shrink-0 text-[20px]">
                          <IconDisplay
                            iconName={link.icon ? link.icon : ""}
                            iconSet={
                              link.icon
                                ? link.icon.slice(0, 2).toLowerCase()
                                : ""
                            }
                          />
                        </span>
                        <span className="truncate text-[15px]">
                          {link.menu_name}
                        </span>
                      </span>

                      {hasChildren && (
                        <span className="shrink-0 text-white/60">
                          {isExpanded ? (
                            <FiChevronUp className="text-base" />
                          ) : (
                            <FiChevronDown className="text-base" />
                          )}
                        </span>
                      )}
                    </button>

                    {hasChildren && isExpanded && (
                      <div
                        className={cn(
                          "relative mb-1.5",
                          "before:absolute before:left-[18px] before:top-0 before:h-full before:w-[1.5px] before:rounded-sm before:bg-white/20",
                        )}
                      >
                        {link.children.map((item, idx) => {
                          const isChildItemActive = item.route === pathname;
                          return (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => navigateTo(item.route)}
                              className={cn(
                                "relative w-full cursor-pointer rounded-md py-[9px] pl-9 pr-8 text-left transition-all duration-150",
                                "before:absolute before:left-[18px] before:top-1/2 before:h-[1.5px] before:w-2.5 before:-translate-y-1/2 before:bg-white/20",
                                isChildItemActive
                                  ? "text-white after:absolute after:right-2.5 after:top-1/2 after:-translate-y-1/2 after:text-[10px] after:text-white/70 after:content-['◄']"
                                  : "text-white/70 hover:bg-white/5 hover:text-white",
                              )}
                            >
                              <span
                                className={cn(
                                  "text-[13.5px] tracking-wide",
                                  isChildItemActive
                                    ? "font-semibold"
                                    : "font-medium",
                                )}
                              >
                                {item.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
        </nav>
      </ScrollArea>

      {/* Bottom brand */}
      <div className="flex h-10 shrink-0 items-center border-t border-white/10 px-4">
        <Link
          href="https://prioritysolutions.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer text-xs font-medium tracking-widest text-white/50 uppercase hover:text-white/80"
        >
          By Priority Solutions
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;
