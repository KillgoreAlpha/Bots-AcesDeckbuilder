import Image from "next/image";
import { FunctionComponent } from "react";
import { ICardProps } from "../../interfaces/ui.interface";
import classNames from "classnames";
import { useSession } from "next-auth/react";

export const Card: FunctionComponent<ICardProps> = ({ card, handleDelete }) => {
  const { status } = useSession();

  const showCardControls = false;

  return (
    <article className="max-w-sm my-4 mx-auto">
      <div className="flex justify-end items-center">
        {showCardControls && (
          <button
            data-a11y-dialog-show="deck-selection-dialog"
            title="Add to deck"
            data-card-id={card.id}
            aria-label="Add to deck"
          >
            <svg
              width="24"
              height="24"
              className="h-10 w-10"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 16L17 18V8L12 6L7 8V18L12 16ZM9 15.0459L12 13.8459L15 15.0459V9.35407L12 8.15407L9 9.35407V15.0459Z"
                fill="currentColor"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="bg-cs-surface p-2 rounded-xl">
        <div className="relative rounded-tl-xl rounded-tr-xl overflow-hidden">
          <div className="relative h-64 w-96">
            <Image
              src={card.image_path || card.imagePath || '/placeholder.png'}
              alt={`${card.title} cover art`}
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
          <span className="absolute bottom-0 right-0 bg-cs-surface text-white text-sm px-2 py-2 flex items-center justify-center rounded-tl-2xl">
            <span className="rounded-full overflow-hidden h-6 w-6 mr-2">
              <Image
                src={card?.user?.image as string}
                alt={`${card?.user?.name} profile image`}
                height={50}
                width={50}
              />
            </span>
            {card?.user?.name}
          </span>
        </div>
        <div className="text-white py-1">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xl">{card.title}</h3>
          </div>
          <p className="text-xs">{card.description}</p>
          <div className="mt-2 p-2 bg-cs-raised rounded-bl-xl rounded-br-xl">
            <ul className="text-cs-fg">
              {card.attack &&
                card.attack.map((attack: any) => (
                  <li
                    key={attack.id}
                    className="leading-none pb-2 border-b border-cs-border mb-2 last-of-type:border-0 last-of-type:pb-0"
                  >
                    <div className="flex justify-between items-center pb-1">
                      <div className="flex justify-start items-center">
                        <span
                          className={`${classNames({
                            "bg-red-500": attack.type == "Aggressive",
                            "bg-primary": attack.type == "Passive",
                            "bg-green-500": attack.type == "Defensive",
                          })} rounded-full p-1 text-white font-bold text-xs`}
                        >
                          {attack.ap}
                        </span>
                        <span className="text-xl italic font-bold pl-2">
                          {attack.title}
                        </span>
                      </div>
                      <span className="italic text-sm">{attack.type}</span>
                    </div>
                    <span className="text-xs">{attack.description}</span>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
};
