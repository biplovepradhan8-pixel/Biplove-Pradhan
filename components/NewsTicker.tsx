import React, { useState, useEffect } from 'react';
import { NewsArticle } from '../types';

// Mock data since we can't use a real API key in this environment.
const mockNews: NewsArticle[] = [
    { title: "Sensex Hits Record High Amidst Global Economic Recovery.", url: "https://timesofindia.indiatimes.com/" },
    { title: "ISRO's Gaganyaan Mission: Astronaut Training Enters Final Phase.", url: "https://timesofindia.indiatimes.com/" },
    { title: "Monsoon Covers Entire Country, Relief for Farmers.", url: "https://timesofindia.indiatimes.com/" },
    { title: "Team India Prepares for Upcoming T20 World Series.", url: "https://timesofindia.indiatimes.com/" },
    { title: "New Policy to Boost 'Make in India' for Electronics Manufacturing.", url: "https://timesofindia.indiatimes.com/" },
];

const NewsTicker: React.FC = () => {
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchNews = async () => {
            setLoading(true);
            setError(null);
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            try {
                // In a real app, you would fetch from a news API here.
                setArticles(mockNews);
            } catch (err) {
                setError("Failed to load news headlines.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchNews();
    }, []);

    const NewsContent = () => (
        <div className="ticker-content flex items-center">
            {[...articles, ...articles].map((article, index) => (
                <React.Fragment key={index}>
                    <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-700 dark:text-gray-300 hover:text-blue-500 dark:hover:text-blue-400 hover:underline whitespace-nowrap">
                        {article.title}
                    </a>
                    <span className="mx-4 text-gray-400 dark:text-gray-500">&bull;</span>
                </React.Fragment>
            ))}
        </div>
    );

    return (
        <div className="bg-gray-100/70 dark:bg-gray-900/50 p-2 border-b border-gray-200/50 dark:border-gray-700/50 flex-shrink-0">
            <div className="ticker-wrap relative overflow-hidden">
                {loading && <div className="h-5 bg-gray-300 dark:bg-gray-600 rounded animate-pulse w-3/4"></div>}
                {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                {!loading && !error && articles.length > 0 && <NewsContent />}
                
                <style>{`
                    .ticker-wrap {
                        -webkit-mask-image: linear-gradient(to right, transparent, black 20px, black 95%, transparent);
                        mask-image: linear-gradient(to right, transparent, black 20px, black 95%, transparent);
                    }
                    .ticker-content {
                        animation: scroll-left 60s linear infinite;
                    }
                    @keyframes scroll-left {
                        from { transform: translateX(0%); }
                        to { transform: translateX(-50%); }
                    }
                `}</style>
            </div>
        </div>
    );
};

export default NewsTicker;
