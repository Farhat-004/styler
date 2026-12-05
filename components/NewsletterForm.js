"use client";

import { ArrowUpRight } from "lucide-react";

export default function NewsletterForm() {
    return (
        <form
            className="flex border-b border-[#a8a59b] pb-2"
            onSubmit={(event) => {
                event.preventDefault();
                alert("You’re on the list. Thank you!");
            }}
        >
            <input
                className="bg-transparent outline-none text-sm flex-1 min-w-0"
                type="email"
                required
                placeholder="Your email address"
            />
            <button type="submit" aria-label="Subscribe">
                <ArrowUpRight size={19} />
            </button>
        </form>
    );
}
