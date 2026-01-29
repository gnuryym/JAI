import { Layout } from "@/components/Layout";
import { ChatInterface } from "@/components/ChatInterface";
import { ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <Layout>
      <div className="space-y-6">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-2 mb-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent-foreground text-xs font-semibold uppercase tracking-wider mb-2">
            <ShieldAlert className="w-3 h-3" />
            Early Assessment AI
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground text-balance">
            How are you feeling today?
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-balance">
            Describe your symptoms or upload a photo for an instant, ethical AI-powered health assessment.
          </p>
        </motion.div>

        <ChatInterface />
      </div>
    </Layout>
  );
}
