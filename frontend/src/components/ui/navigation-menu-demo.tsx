import { AnimatedNavFramer } from "@/components/ui/navigation-menu";

export function NavigationMenuDemo() {
  return (
    <div className="relative min-h-[160vh] bg-background text-foreground flex flex-col items-center">
      <AnimatedNavFramer className="fixed top-6 left-1/2 -translate-x-1/2 z-50" />
      <main className="container mx-auto px-4 max-w-4xl w-full">
        <div className="min-h-screen pt-36 flex flex-col items-center text-center">
          <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-accent text-accent-foreground border border-border mb-4">
            Framer Motion Scroll Collapsible Navigation
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Navigation with Framer Motion
          </h1>
          <p className="text-muted-foreground mt-4 text-base max-w-md">
            Scroll down to see the navbar shrink into a compact pill. Click the circle or scroll back up to expand it.
          </p>

          <div className="mt-12 p-6 rounded-xl bg-card border border-border w-full text-left">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider font-mono">
              Component Highlights
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Responsive motion physics with spring damping and stagger children</li>
              <li>• Automatic scroll position collapse / expand threshold detection</li>
              <li>• Full shadcn UI theme integration (`bg-background`, `border-border`, `text-muted-foreground`)</li>
            </ul>
          </div>
        </div>

        <div className="min-h-[60vh] bg-muted/60 rounded-xl p-8 border border-border mb-24">
          <h2 className="text-2xl font-bold text-foreground">Extended Page Content</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            This secondary content area provides scroll space to trigger the scroll threshold. Notice how the navigation bar smoothly collapses into a floating icon pill to maximize viewing real estate for criminal intelligence analysis.
          </p>
        </div>
      </main>
    </div>
  );
}

export default NavigationMenuDemo;
