using System;
using System.Collections.Generic;
using OpenQA.Selenium;

namespace NexusQA.Engines
{
    public static class SelfHealingLocator
    {
        public static IWebElement FindWithHealing(IWebDriver driver, params By[] fallbackLocators)
        {
            foreach (var locator in fallbackLocators)
            {
                var elements = driver.FindElements(locator);
                if (elements.Count > 0 && elements[0].Displayed)
                {
                    return elements[0];
                }
            }
            throw new NoSuchElementException("All self-healing fallback locators exhausted.");
        }

        public static IWebElement FindInShadowRoot(IWebDriver driver, By hostLocator, By innerLocator)
        {
            ISearchContext shadowRoot = driver.FindElement(hostLocator).GetShadowRoot();
            return shadowRoot.FindElement(innerLocator);
        }
    }
}
