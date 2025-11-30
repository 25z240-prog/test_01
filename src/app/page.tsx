"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Plus, UtensilsCrossed, LogOut, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import MenuItemCard from "@/components/menu-item-card";
import AddMenuItemDialog from "@/components/add-menu-item-dialog";
import { type MenuItem } from "@/lib/types";
import { getMenuItems, addMenuItem, voteForItem, getUserVotes } from "@/lib/db-service";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Home() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [votedItems, setVotedItems] = useState<Set<string>>(new Set());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load menu items and user votes on mount or when user changes
  useEffect(() => {
    async function loadData() {
      try {
        setError(null);
        setPageLoading(true);
        
        // Fetch menu items from database
        const items = await getMenuItems();
        setMenuItems(items);

        // If user is logged in, fetch their votes
        if (user) {
          const userVotes = await getUserVotes(user.uid);
          setVotedItems(new Set(userVotes));
        } else {
          setVotedItems(new Set());
        }
      } catch (err) {
        console.error("Failed to load data:", err);
        setError("Failed to load menu items. Please try again.");
        toast({
          title: "Error",
          description: "Could not load menu items from database",
          variant: "destructive",
        });
      } finally {
        setPageLoading(false);
      }
    }

    if (!authLoading) {
      loadData();
    }
  }, [user, authLoading, toast]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  if (authLoading || pageLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full border-4 border-muted border-t-primary h-12 w-12 mb-4"></div>
          <p className="text-muted-foreground">Loading menu items...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Redirect will happen in useEffect
  }

  const handleVote = async (itemId: string) => {
    if (votedItems.has(itemId)) return;

    try {
      await voteForItem(itemId, user.uid);
      setMenuItems((currentItems) =>
        currentItems.map((item) =>
          item.id === itemId ? { ...item, votes: item.votes + 1 } : item
        )
      );
      setVotedItems((prev) => new Set(prev).add(itemId));
      toast({
        title: "Vote recorded!",
        description: "Your vote has been counted.",
      });
    } catch (err) {
      console.error("Failed to vote:", err);
      toast({
        title: "Error",
        description: "Failed to record your vote. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAddItem = async (newItemData: Omit<MenuItem, "id" | "votes">) => {
    try {
      const itemId = await addMenuItem(newItemData);
      const fullNewItem: MenuItem = {
        ...newItemData,
        id: itemId,
        votes: 0,
      };
      setMenuItems((currentItems) => [fullNewItem, ...currentItems]);
      toast({
        title: "Success!",
        description: "Your menu item has been proposed.",
      });
    } catch (err) {
      console.error("Failed to add item:", err);
      toast({
        title: "Error",
        description: "Failed to propose item. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Goodbye!",
        description: "You have been logged out successfully.",
      });
      router.push("/login");
    } catch (err) {
      console.error("Failed to logout:", err);
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    }
  };

  const sortedMenuItems = [...menuItems].sort((a, b) => b.votes - a.votes);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <UtensilsCrossed className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold font-headline text-primary">
              Hostel Chow Vote
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user.email}
            </span>
            <AddMenuItemDialog
              onAddItem={handleAddItem}
              open={isDialogOpen}
              onOpenChange={setIsDialogOpen}
            >
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Propose an Item</span>
                <span className="sm:hidden">Add Item</span>
              </Button>
            </AddMenuItemDialog>
            <Button
              variant="ghost"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
              <span className="ml-2 hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-8 md:py-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
              Weekly Menu Proposals
            </h2>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl mt-4">
              Vote for your favorite dishes to see them on next week&apos;s menu! The most popular items win.
            </p>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {sortedMenuItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sortedMenuItems.map((item, index) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  rank={index + 1}
                  onVote={() => handleVote(item.id)}
                  isVoted={votedItems.has(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center">
              <div className="mb-4 rounded-full bg-muted p-4">
                <UtensilsCrossed className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight font-headline">
                No menu items proposed yet.
              </h3>
              <p className="text-muted-foreground mt-2">
                Be the first to propose a delicious new dish for the menu!
              </p>
              <AddMenuItemDialog
                onAddItem={handleAddItem}
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
              >
                <Button className="mt-6">
                  <Plus className="mr-2 h-4 w-4" />
                  Propose an Item
                </Button>
              </AddMenuItemDialog>
            </div>
          )}
        </section>
      </main>

      <footer className="py-6 md:px-8 md:py-0 border-t">
        <div className="container flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground">
            Built for the hostel community. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
