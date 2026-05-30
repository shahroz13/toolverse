"use client";

import { useState, useRef, useEffect } from "react";
import { categories, allTools, searchTools, getToolById } from "@/lib/tools-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, X, ArrowLeft, Wrench, Sparkles, Zap, Globe, Shield, ChevronRight, Star, Users } from "lucide-react";

// Text Tools
import { WordCounter } from "@/components/tools/word-counter";
import { CaseConverter } from "@/components/tools/case-converter";
import { LoremIpsumGenerator } from "@/components/tools/lorem-ipsum-generator";
import { TextToSpeech } from "@/components/tools/text-to-speech";
import { SpeechToText } from "@/components/tools/speech-to-text";
import { TextDiffChecker } from "@/components/tools/text-diff-checker";
import { RemoveDuplicateLines } from "@/components/tools/remove-duplicate-lines";
import { TextSorter } from "@/components/tools/text-sorter";
import { WordFrequencyCounter } from "@/components/tools/word-frequency-counter";
import { EmojiPicker } from "@/components/tools/emoji-picker";
import { GrammarChecker } from "@/components/tools/grammar-checker";
import { PlagiarismChecker } from "@/components/tools/plagiarism-checker";

// Developer Tools
import { JsonFormatter } from "@/components/tools/json-formatter";
import { Base64Encoder } from "@/components/tools/base64-encoder";
import { UrlEncoder } from "@/components/tools/url-encoder";
import { ColorConverter } from "@/components/tools/color-converter";
import { NumberBaseConverter } from "@/components/tools/number-base-converter";
import { HtmlEncoder } from "@/components/tools/html-encoder";
import { JwtDecoder } from "@/components/tools/jwt-decoder";
import { RegexTester } from "@/components/tools/regex-tester";
import { CronExpressionGenerator } from "@/components/tools/cron-expression-generator";
import { MarkdownPreview } from "@/components/tools/markdown-preview";

// CSS & Design Tools
import { CssGradientGenerator } from "@/components/tools/css-gradient-generator";
import { BoxShadowGenerator } from "@/components/tools/box-shadow-generator";
import { ColorPaletteGenerator } from "@/components/tools/color-palette-generator";

// Generator Tools
import { PasswordGenerator } from "@/components/tools/password-generator";
import { UuidGenerator } from "@/components/tools/uuid-generator";
import { HashGenerator } from "@/components/tools/hash-generator";
import { QrCodeGenerator } from "@/components/tools/qr-code-generator";
import { FaviconGenerator } from "@/components/tools/favicon-generator";
import { PlaceholderImageGenerator } from "@/components/tools/placeholder-image-generator";

// SEO Tools
import { MetaTagGenerator } from "@/components/tools/meta-tag-generator";
import { RobotsTxtGenerator } from "@/components/tools/robots-txt-generator";
import { SitemapGenerator } from "@/components/tools/sitemap-generator";
import { OpenGraphPreview } from "@/components/tools/open-graph-preview";

// Image Tools
import { ImageCompressor } from "@/components/tools/image-compressor";
import { ImageCropper } from "@/components/tools/image-cropper";
import { ImageFormatConverter } from "@/components/tools/image-format-converter";
import { ImageToText } from "@/components/tools/image-to-text";

// Calculator Tools
import { BmiCalculator } from "@/components/tools/bmi-calculator";
import { PercentageCalculator } from "@/components/tools/percentage-calculator";
import { AgeCalculator } from "@/components/tools/age-calculator";
import { DiscountCalculator } from "@/components/tools/discount-calculator";
import { UnitConverter } from "@/components/tools/unit-converter";
import { EmiCalculator } from "@/components/tools/emi-calculator";
import { CompoundInterestCalculator } from "@/components/tools/compound-interest-calculator";
import { SalaryTaxCalculator } from "@/components/tools/salary-tax-calculator";
import { TipCalculator } from "@/components/tools/tip-calculator";
import { CurrencyConverter } from "@/components/tools/currency-converter";
import { CreditCardPayoffCalculator } from "@/components/tools/credit-card-payoff-calculator";
import { MortgageCalculator } from "@/components/tools/mortgage-calculator";

// Security & Privacy Tools
import { PasswordStrengthChecker } from "@/components/tools/password-strength-checker";
import { IpAddressLookup } from "@/components/tools/ip-address-lookup";
import { BrowserFingerprint } from "@/components/tools/browser-fingerprint";

// Productivity Tools
import { PomodoroTimer } from "@/components/tools/pomodoro-timer";
import { StopwatchTimer } from "@/components/tools/stopwatch-timer";
import { WorldClock } from "@/components/tools/world-clock";
import { TodoList } from "@/components/tools/todo-list";
import { Notepad } from "@/components/tools/notepad";
import { Whiteboard } from "@/components/tools/whiteboard";
import { ScreenRecorder } from "@/components/tools/screen-recorder";

const toolComponents: Record<string, React.ComponentType> = {
  // Text Tools
  "word-counter": WordCounter,
  "case-converter": CaseConverter,
  "lorem-ipsum-generator": LoremIpsumGenerator,
  "text-to-speech": TextToSpeech,
  "speech-to-text": SpeechToText,
  "text-diff-checker": TextDiffChecker,
  "remove-duplicate-lines": RemoveDuplicateLines,
  "text-sorter": TextSorter,
  "word-frequency-counter": WordFrequencyCounter,
  "emoji-picker": EmojiPicker,
  "grammar-checker": GrammarChecker,
  "plagiarism-checker": PlagiarismChecker,
  // Developer Tools
  "json-formatter": JsonFormatter,
  "base64-encoder": Base64Encoder,
  "url-encoder": UrlEncoder,
  "color-converter": ColorConverter,
  "number-base-converter": NumberBaseConverter,
  "html-encoder": HtmlEncoder,
  "jwt-decoder": JwtDecoder,
  "regex-tester": RegexTester,
  "cron-expression-generator": CronExpressionGenerator,
  "markdown-preview": MarkdownPreview,
  // CSS & Design Tools
  "css-gradient-generator": CssGradientGenerator,
  "box-shadow-generator": BoxShadowGenerator,
  "color-palette-generator": ColorPaletteGenerator,
  // Generator Tools
  "password-generator": PasswordGenerator,
  "uuid-generator": UuidGenerator,
  "hash-generator": HashGenerator,
  "qr-code-generator": QrCodeGenerator,
  "favicon-generator": FaviconGenerator,
  "placeholder-image-generator": PlaceholderImageGenerator,
  // SEO Tools
  "meta-tag-generator": MetaTagGenerator,
  "robots-txt-generator": RobotsTxtGenerator,
  "sitemap-generator": SitemapGenerator,
  "open-graph-preview": OpenGraphPreview,
  // Image Tools
  "image-compressor": ImageCompressor,
  "image-cropper": ImageCropper,
  "image-format-converter": ImageFormatConverter,
  "image-to-text": ImageToText,
  // Calculator Tools
  "bmi-calculator": BmiCalculator,
  "percentage-calculator": PercentageCalculator,
  "age-calculator": AgeCalculator,
  "discount-calculator": DiscountCalculator,
  "unit-converter": UnitConverter,
  "emi-calculator": EmiCalculator,
  "compound-interest-calculator": CompoundInterestCalculator,
  "salary-tax-calculator": SalaryTaxCalculator,
  "tip-calculator": TipCalculator,
  "currency-converter": CurrencyConverter,
  "credit-card-payoff-calculator": CreditCardPayoffCalculator,
  "mortgage-calculator": MortgageCalculator,
  // Security & Privacy Tools
  "password-strength-checker": PasswordStrengthChecker,
  "ip-address-lookup": IpAddressLookup,
  "browser-fingerprint": BrowserFingerprint,
  // Productivity Tools
  "pomodoro-timer": PomodoroTimer,
  "stopwatch-timer": StopwatchTimer,
  "world-clock": WorldClock,
  "todo-list": TodoList,
  "notepad": Notepad,
  "whiteboard": Whiteboard,
  "screen-recorder": ScreenRecorder,
};

export default function Home() {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const toolRef = useRef<HTMLDivElement>(null);

  const filteredTools = isSearching ? searchTools(searchQuery) : null;
  const currentTool = activeTool ? getToolById(activeTool) : null;
  const ToolComponent = activeTool ? toolComponents[activeTool] : null;

  // Handle hash-based navigation
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      const hash = window.location.hash.slice(1);
      if (hash && getToolById(hash)) {
        requestAnimationFrame(() => setActiveTool(hash));
      }
    }
  }, []);

  useEffect(() => {
    if (activeTool) {
      window.location.hash = activeTool;
      setTimeout(() => {
        toolRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [activeTool]);

  const handleToolClick = (toolId: string) => {
    setActiveTool(toolId);
    setSearchQuery("");
    setIsSearching(false);
  };

  const handleBack = () => {
    setActiveTool(null);
    window.location.hash = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchFocus = () => setIsSearching(true);
  const handleSearchBlur = () => {
    if (!searchQuery) setIsSearching(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Wrench className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">ToolVerse</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>100% Free • No Sign-up • Privacy First</span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        {!activeTool && (
          <section className="relative overflow-hidden border-b">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
            <div className="container mx-auto px-4 py-12 md:py-20 relative">
              <div className="max-w-3xl mx-auto text-center space-y-6">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
                  <Sparkles className="w-4 h-4" />
                  60+ Free Online Tools
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                  Free Online Tools
                  <br />
                  <span className="text-muted-foreground">for Everyone</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                  Word counter, password generator, JSON formatter, regex tester, CSS generator, calculators, and more.
                  All tools work in your browser — no data sent to servers.
                </p>
                {/* Search Bar */}
                <div className="relative max-w-lg mx-auto">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search tools... (e.g., word counter, BMI, JSON)"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setIsSearching(true); }}
                    onFocus={handleSearchFocus}
                    onBlur={handleSearchBlur}
                    className="pl-10 pr-10 h-12 text-base"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => { setSearchQuery(""); setIsSearching(false); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                    </button>
                  )}
                </div>
                {/* Quick Stats */}
                <div className="flex flex-wrap justify-center gap-6 pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    <span>Lightning Fast</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span>Privacy First</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Globe className="w-4 h-4 text-blue-500" />
                    <span>Works Offline</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Active Tool View */}
        {activeTool && currentTool && ToolComponent && (
          <section ref={toolRef} className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
              {/* Back Button & Tool Header */}
              <div className="mb-6">
                <Button variant="ghost" onClick={handleBack} className="mb-4 -ml-2">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  All Tools
                </Button>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <currentTool.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold">{currentTool.name}</h1>
                    <p className="text-muted-foreground mt-1">{currentTool.longDescription}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {currentTool.keywords.slice(0, 4).map((kw) => (
                    <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
                  ))}
                </div>
              </div>
              <Separator className="mb-6" />

              {/* Ad Placeholder - Top */}
              <div className="mb-6 p-4 bg-muted/30 border border-dashed rounded-lg text-center text-sm text-muted-foreground">
                Advertisement
              </div>

              {/* Tool Component */}
              <Card>
                <CardContent className="p-4 md:p-6">
                  <ToolComponent />
                </CardContent>
              </Card>

              {/* Ad Placeholder - Bottom */}
              <div className="mt-6 p-4 bg-muted/30 border border-dashed rounded-lg text-center text-sm text-muted-foreground">
                Advertisement
              </div>

              {/* Related Tools */}
              <div className="mt-8">
                <h2 className="text-lg font-semibold mb-4">More Tools</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {allTools
                    .filter((t) => t.id !== activeTool)
                    .slice(0, 8)
                    .map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => handleToolClick(tool.id)}
                        className="text-left p-3 rounded-lg border hover:bg-muted/50 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center gap-2">
                          <tool.icon className="w-4 h-4 text-primary shrink-0" />
                          <span className="text-sm font-medium truncate">{tool.name}</span>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tools Grid - Home */}
        {!activeTool && (
          <section className="container mx-auto px-4 py-8">
            {/* Search Results */}
            {isSearching && searchQuery && filteredTools && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">
                  Search Results ({filteredTools.length})
                </h2>
                {filteredTools.length === 0 ? (
                  <p className="text-muted-foreground">No tools found for &quot;{searchQuery}&quot;</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTools.map((tool) => (
                      <Card
                        key={tool.id}
                        className="cursor-pointer hover:shadow-lg transition-all group"
                        onClick={() => handleToolClick(tool.id)}
                      >
                        <CardContent className="p-5">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                              <tool.icon className="w-5 h-5 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-base">{tool.name}</h3>
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{tool.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Categories */}
            {(!isSearching || !searchQuery) && categories.map((category) => (
              <div key={category.id} className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                    <category.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{category.name}</h2>
                    <p className="text-sm text-muted-foreground">{category.description}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {category.tools.map((tool) => (
                    <Card
                      key={tool.id}
                      className="cursor-pointer hover:shadow-lg transition-all group border"
                      onClick={() => handleToolClick(tool.id)}
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                            <tool.icon className="w-5 h-5 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-sm">{tool.name}</h3>
                              {tool.searchVolume === "Very High" && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                                  Popular
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{tool.description}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}

            {/* Ad Placeholder - Middle */}
            <div className="my-8 p-4 bg-muted/30 border border-dashed rounded-lg text-center text-sm text-muted-foreground">
              Advertisement
            </div>

            {/* Why Choose Us / Trust Section */}
            <section className="py-12 border-t">
              <h2 className="text-2xl font-bold text-center mb-8">Why Choose ToolVerse?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { icon: Shield, title: "Privacy First", desc: "All tools process data locally in your browser. We never send your data to any server." },
                  { icon: Zap, title: "Lightning Fast", desc: "No server roundtrips. Every tool works instantly in your browser with zero latency." },
                  { icon: Star, title: "100% Free", desc: "All tools are completely free to use. No sign-up, no limits, no hidden charges." },
                  { icon: Users, title: "Trusted by Thousands", desc: "Used by developers, writers, students, and professionals around the world daily." },
                ].map((item) => (
                  <div key={item.title} className="text-center space-y-3 p-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* FAQ Section for SEO */}
            <section className="py-12 border-t">
              <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
              <div className="max-w-3xl mx-auto space-y-4">
                {[
                  {
                    q: "Are these online tools free to use?",
                    a: "Yes, all tools on ToolVerse are 100% free to use with no sign-up required. There are no hidden charges, premium tiers, or usage limits."
                  },
                  {
                    q: "Is my data safe when using these tools?",
                    a: "Absolutely. All tools process data directly in your browser. No data is sent to any server. Your text, passwords, and calculations stay completely private on your device."
                  },
                  {
                    q: "Do these tools work on mobile devices?",
                    a: "Yes! ToolVerse is fully responsive and works perfectly on smartphones, tablets, and desktop computers. All tools are optimized for touch interfaces."
                  },
                  {
                    q: "What tools are available on ToolVerse?",
                    a: "ToolVerse offers 60+ free online tools across 9 categories including Text Tools (word counter, case converter, grammar checker), Developer Tools (JSON formatter, regex tester, JWT decoder), CSS & Design Tools (gradient generator, box shadow generator), Generator Tools (password generator, QR code generator), SEO Tools (meta tag generator, sitemap generator), Image Tools (compressor, cropper, converter), Calculator Tools (BMI, EMI, mortgage, compound interest), Security Tools (password strength checker, IP lookup), and Productivity Tools (Pomodoro timer, to-do list, whiteboard)."
                  },
                  {
                    q: "Do I need to install anything to use these tools?",
                    a: "No installation needed. All tools run directly in your web browser. Just visit the website and start using any tool immediately."
                  },
                  {
                    q: "Can I use these tools for commercial purposes?",
                    a: "Yes, you can use all tools on ToolVerse for both personal and commercial purposes at no cost."
                  },
                ].map((faq) => (
                  <Card key={faq.q}>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-sm mb-2">{faq.q}</h3>
                      <p className="text-sm text-muted-foreground">{faq.a}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* SEO Content Section */}
            <section className="py-12 border-t">
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">Free Online Tools — All in One Place</h2>
                <div className="prose prose-sm text-muted-foreground space-y-3">
                  <p>
                    ToolVerse is your one-stop destination for free online tools. Whether you need to count words in an essay,
                    generate a secure password, format JSON data, calculate your BMI, convert currencies, check your mortgage payments,
                    or build CSS gradients — we have you covered. All {allTools.length} tools work instantly in your browser with complete privacy.
                  </p>
                  <p>
                    Our tools span 9 categories: Text Tools for writing and analysis, Developer Tools for encoding and formatting,
                    CSS & Design Tools for visual styling, Generator Tools for passwords and QR codes, SEO Tools for meta tags and sitemaps,
                    Image Tools for compression and conversion, Calculator Tools for finance and health, Security Tools for privacy checks,
                    and Productivity Tools for timers and task management. They are designed for students, developers, writers, designers,
                    and professionals who need quick, reliable results without the hassle of signing up or downloading software.
                  </p>
                  <p>
                    Popular tools include the <strong>Word Counter</strong> for counting words and characters, the <strong>Password Generator</strong>
                    for creating secure passwords, the <strong>JSON Formatter</strong> for validating and beautifying JSON data, the <strong>BMI Calculator</strong>
                    for checking your body mass index, the <strong>QR Code Generator</strong> for creating scannable codes, the <strong>EMI Calculator</strong>
                    for loan planning, and the <strong>Mortgage Calculator</strong> for home payment estimates. Try them all — they&apos;re free!
                  </p>
                </div>
              </div>
            </section>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30 mt-auto">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Wrench className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-bold text-lg">ToolVerse</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Free online tools for everyone. Fast, private, and no sign-up required.
              </p>
            </div>
            {categories.map((cat) => (
              <div key={cat.id}>
                <h3 className="font-semibold text-sm mb-3">{cat.name}</h3>
                <ul className="space-y-2 max-h-48 overflow-y-auto">
                  {cat.tools.map((tool) => (
                    <li key={tool.id}>
                      <button
                        onClick={() => handleToolClick(tool.id)}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {tool.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Separator className="mb-4" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} ToolVerse. All rights reserved.</p>
            <p className="font-medium">Developed by <span className="text-primary font-bold">Sheri</span></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
